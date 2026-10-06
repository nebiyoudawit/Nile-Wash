// Run with: npm test   (inside the server folder)
//
// These tests start the real app on a spare port and check the rules that
// guard every route: who is let in, and what input is refused. None of them
// reads or writes the database, so they are safe to run anywhere, CI included.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET ??= "test-secret";
process.env.DATABASE_URL ??= "postgresql://nobody:nothing@localhost:5432/unused";

const { default: app } = await import("../src/app.js");
const { addDays, dayEnd, dayStart, isDay, shopDay } = await import("../src/lib/shopDay.js");
const { MAX_TEXT } = await import("../src/middleware/limitText.js");

let server;
let base;

const tokenFor = (role) =>
  jwt.sign({ id: 1, username: "test", name: "Test", role }, process.env.JWT_SECRET);

const call = async (path, { method = "GET", token, body } = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return { status: res.status, data: await res.json().catch(() => null), headers: res.headers };
};

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

test("health answers without a login", async () => {
  const res = await call("/health");

  assert.equal(res.status, 200);
  assert.deepEqual(res.data, { status: "ok" });
});

test("security headers are set", async () => {
  const res = await call("/health");

  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
});

test("an unknown /api address is a 404", async () => {
  assert.equal((await call("/nothing-here")).status, 404);
});

test("every data route needs a login", async () => {
  const paths = [
    "/orders",
    "/customers",
    "/items",
    "/services",
    "/settings",
    "/payments",
    "/payment-accounts",
    "/drawer/today",
    "/expenses",
    "/reports/activity",
    "/reports/financial",
    "/auth/me",
  ];

  for (const path of paths) {
    assert.equal((await call(path)).status, 401, path);
  }
});

test("a made-up or wrongly signed token is refused", async () => {
  const forged = jwt.sign({ id: 1, role: "admin" }, "some-other-secret");

  assert.equal((await call("/auth/me", { token: "not-a-token" })).status, 401);
  assert.equal((await call("/auth/me", { token: forged })).status, 401);
});

test("an expired token is refused", async () => {
  const expired = jwt.sign({ id: 1, role: "admin" }, process.env.JWT_SECRET, { expiresIn: -10 });

  assert.equal((await call("/auth/me", { token: expired })).status, 401);
});

test("a valid token reaches /auth/me", async () => {
  const res = await call("/auth/me", { token: tokenFor("employee") });

  assert.equal(res.status, 200);
  assert.equal(res.data.user.role, "employee");
});

test("the front desk can't open owner-only routes", async () => {
  const token = tokenFor("employee");
  const ownerOnly = [
    ["GET", "/expenses"],
    ["POST", "/expenses"],
    ["DELETE", "/expenses/1"],
    ["GET", "/payments"],
    ["GET", "/reports/financial"],
    ["GET", "/reports/dashboard"],
    ["GET", "/reports/export"],
    ["GET", "/drawer"],
    ["POST", "/drawer/withdrawals"],
    ["POST", "/items"],
    ["PATCH", "/items/1"],
    ["PATCH", "/services/1"],
    ["PUT", "/settings/express-multiplier"],
    ["DELETE", "/customers/1"],
  ];

  for (const [method, path] of ownerOnly) {
    const body = method === "GET" ? undefined : {};

    assert.equal((await call(path, { method, token, body })).status, 403, `${method} ${path}`);
  }
});

test("login needs a username and a password", async () => {
  assert.equal((await call("/auth/login", { method: "POST", body: {} })).status, 400);
});

test("a body that isn't JSON is a 400, not a crash", async () => {
  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not json",
  });

  assert.equal(res.status, 400);
});

test("text longer than the limit is refused", async () => {
  const res = await call("/customers", {
    method: "POST",
    token: tokenFor("employee"),
    body: { name: "a".repeat(MAX_TEXT + 1), phone: "0911234567" },
  });

  assert.equal(res.status, 400);
  assert.match(res.data.error, /too long/);
});

test("bad input is refused before anything is saved", async () => {
  const admin = tokenFor("admin");
  const desk = tokenFor("employee");

  const cases = [
    ["/orders", desk, { customerId: 1, lines: [] }],
    ["/orders", desk, { customerId: "x", lines: [{ itemId: 1, serviceId: 1, quantity: 1 }] }],
    ["/orders", desk, { customerId: 1, lines: [{ itemId: 1, serviceId: 1, quantity: 0 }] }],
    ["/customers", desk, { name: "", phone: "0911234567" }],
    ["/customers", desk, { name: "Abebe", phone: "12" }],
    ["/items", admin, { name: "Scarf", price: -5 }],
    ["/expenses", admin, { category: "PARTY", amount: 100 }],
    ["/expenses", admin, { category: "RENT", amount: 0 }],
    ["/expenses", admin, { category: "RENT", amount: 100, date: "2999-01-01" }],
    ["/drawer/withdrawals", admin, { amount: 1.5 }],
  ];

  for (const [path, token, body] of cases) {
    const res = await call(path, { method: "POST", token, body });

    assert.equal(res.status, 400, `${path} ${JSON.stringify(body)}`);
  }
});

test("an id in the URL must be a whole number", async () => {
  assert.equal((await call("/orders/abc", { token: tokenFor("employee") })).status, 400);
});

test("too many logins from one address are slowed down", async () => {
  let last;

  for (let i = 0; i < 12; i += 1) {
    last = await call("/auth/login", { method: "POST", body: {} });
  }

  assert.equal(last.status, 429);
});

test("shop days follow Addis Ababa time", () => {
  // 22:30 UTC is already 01:30 the next day in Addis Ababa
  assert.equal(shopDay(new Date("2026-10-05T22:30:00Z")), "2026-10-06");
  assert.equal(dayStart("2026-10-06").toISOString(), "2026-10-05T21:00:00.000Z");
  assert.equal(dayEnd("2026-10-06").toISOString(), "2026-10-06T21:00:00.000Z");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(isDay("2026-10-06"), true);
  assert.equal(isDay("06/10/2026"), false);
});
