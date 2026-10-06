// Single place the app gets its data from.
// Everything here is sample data for now; when the backend is ready,
// replace the bodies of these functions with calls to /api/... and the
// rest of the app keeps working unchanged.

const API_URL = import.meta.env.VITE_API_URL;

// Sends a JSON request to the backend and returns the parsed answer.
// Throws an Error carrying the server's message when the request fails.
const request = async (path, { method = "GET", body, token } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server.");
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) throw new Error(data?.error || "Something went wrong.");

  return data;
};

// Resolves to { token, user }; throws when the login is wrong
export const login = (username, password) =>
  request("/auth/login", { method: "POST", body: { username, password } });

// Resolves to { user } for a token the server still accepts
export const getMe = (token) => request("/auth/me", { token });

// ── Pricing ────────────────────────────────────────────────
// The server calls the display name "name"; the pages call it "label".

const toItem = (item) => ({
  id: item.id,
  label: item.name,
  price: item.price,
  active: item.active,
});

const toService = (service) => ({
  id: service.id,
  label: service.name,
  multiplier: service.multiplier,
});

// Resolves to { items, services, expressMultiplier }.
// Admins get turned-off items too; everyone else only active ones.
export const getPricing = async (token) => {
  const [items, services, settings] = await Promise.all([
    request("/items?all=true", { token }),
    request("/services", { token }),
    request("/settings", { token }),
  ]);

  return {
    items: items.map(toItem),
    services: services.map(toService),
    expressMultiplier: settings.expressMultiplier,
  };
};

export const createItem = (token, { label, price }) =>
  request("/items", { method: "POST", token, body: { name: label, price } });

export const updateItem = (token, id, { label, price, active }) =>
  request(`/items/${id}`, {
    method: "PATCH",
    token,
    body: { name: label, price, active },
  });

export const updateService = (token, id, { label, multiplier }) =>
  request(`/services/${id}`, {
    method: "PATCH",
    token,
    body: { name: label, multiplier },
  });

export const setExpressMultiplier = (token, value) =>
  request("/settings/express-multiplier", {
    method: "PUT",
    token,
    body: { value },
  });

// ── Customers ──────────────────────────────────────────────

const shortDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

// Turns a server customer into the shape the pages show.
// `code` is the C001-style number; `id` stays the real database id.
const toCustomer = (customer) => ({
  id: customer.id,
  code: `C${String(customer.id).padStart(3, "0")}`,
  name: customer.name,
  phone: customer.phone,
  email: customer.email || "",
  address: customer.address || "",
  totalOrders: customer.totalOrders,
  totalSpent: customer.totalSpent,
  amountOwed: customer.amountOwed,
  joinDate: shortDate(customer.createdAt),
  orders: customer.orders.map((order) => ({
    id: order.code,
    items: order.items,
    total: order.total,
    status: order.status,
    date: shortDate(order.createdAt),
  })),
});

// Newest first. `search` matches part of a name or phone number.
export const getCustomers = async (token, search = "") => {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const customers = await request(`/customers${query}`, { token });

  return customers.map(toCustomer);
};

export const createCustomer = async (token, { name, phone, email, address }) =>
  toCustomer(
    await request("/customers", {
      method: "POST",
      token,
      body: { name, phone, email, address },
    }),
  );

export const updateCustomer = async (
  token,
  id,
  { name, phone, email, address },
) =>
  toCustomer(
    await request(`/customers/${id}`, {
      method: "PATCH",
      token,
      body: { name, phone, email, address },
    }),
  );

// Admins only, and never a customer who has orders
export const deleteCustomer = (token, id) =>
  request(`/customers/${id}`, { method: "DELETE", token });

// ── Orders ─────────────────────────────────────────────────

const clockTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

// "YYYY-MM-DD" in the shop's own time zone
const localDay = (iso) => {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

// Turns a server order into the shape the pages and modals show.
// This is the one place where server names and CAPITAL statuses are
// translated. `id` is the LS-0001 code; `dbId` is the real database id.
const toOrder = (order) => ({
  dbId: order.id,
  id: order.code,
  customerId: order.customer.id,
  customer: order.customer.name,
  phone: order.customer.phone,
  status: order.status.toLowerCase(),
  serviceType: order.serviceType.toLowerCase(),
  expressMultiplier: order.expressRate,
  subtotal: order.subtotal,
  total: order.total,
  paid: order.paid,
  items: order.lines.reduce((count, line) => count + line.quantity, 0),
  dueDate: order.pickupDate,
  date: localDay(order.createdAt),
  createdDate: shortDate(order.createdAt),
  time: clockTime(order.createdAt),
  lines: order.lines.map((line) => ({
    id: line.id,
    itemId: line.itemId,
    serviceId: line.serviceId,
    itemLabel: line.itemName,
    serviceLabel: line.serviceName,
    color: (line.color || "").toLowerCase(),
    colorLabel: line.color || "",
    note: line.note || "",
    qty: line.quantity,
    unitPrice: line.unitPrice,
    lineTotal: line.lineTotal,
  })),
  payments: order.payments.map((payment) => ({
    id: payment.id,
    date: shortDate(payment.createdAt),
    time: clockTime(payment.createdAt),
    method:
      payment.method === "CASH"
        ? "Cash"
        : `Bank (${payment.account?.name ?? "transfer"})`,
    amount: payment.amount,
    note: payment.note || "",
  })),
  history: order.statusChanges.map((change) => ({
    id: change.id,
    from: change.fromStatus ? change.fromStatus.toLowerCase() : null,
    to: change.toStatus.toLowerCase(),
    date: shortDate(change.changedAt),
    time: clockTime(change.changedAt),
  })),
});

// Newest first. Filters are optional: { status, search, customerId }.
export const getOrders = async (token, filters = {}) => {
  const query = new URLSearchParams();

  if (filters.status) query.set("status", filters.status);
  if (filters.search) query.set("search", filters.search);
  if (filters.customerId) query.set("customerId", filters.customerId);

  const text = query.toString();
  const orders = await request(`/orders${text ? `?${text}` : ""}`, { token });

  return orders.map(toOrder);
};

export const getOrder = async (token, dbId) =>
  toOrder(await request(`/orders/${dbId}`, { token }));

// order: { customerId, serviceType, pickupDate?, lines, payment? }
// The server works out every price itself.
export const createOrder = async (token, order) =>
  toOrder(await request("/orders", { method: "POST", token, body: order }));

// status is the lowercase one the pages use ("washing", "canceled", ...)
export const changeOrderStatus = async (token, dbId, status) =>
  toOrder(
    await request(`/orders/${dbId}/status`, {
      method: "PATCH",
      token,
      body: { status: String(status).toUpperCase() },
    }),
  );

// payment: { method: "CASH" | "TRANSFER", accountId?, amount, note? }
export const addPayment = async (token, dbId, payment) =>
  toOrder(
    await request(`/orders/${dbId}/payments`, {
      method: "POST",
      token,
      body: payment,
    }),
  );

// The shop's own Telebirr and bank accounts: [{ id, name, type, number, holderName }]
export const getPaymentAccounts = (token) =>
  request("/payment-accounts", { token });

// ── Cash drawer ────────────────────────────────────────────
// A "day" from the server: { date, opened, openingBalance, openedBy,
// countedCash, reconciled, closedBy, cashIn, transfers, transferTotal, total,
// withdrawals, withdrawalTotal, expectedCash, difference }.
// Today's also carries `payments` (today's transactions), `firstDay`,
// `nextOpening` (what today would open with) and `pendingClose` (an earlier
// day that was never counted).

export const getDrawerToday = (token) => request("/drawer/today", { token });

// The opening cash is carried over from the last count. A number is only
// sent on the very first day, when there is nothing to carry over.
export const openDrawer = (token, openingBalance) =>
  request("/drawer/open", {
    method: "POST",
    token,
    body: openingBalance === undefined ? {} : { openingBalance },
  });

// Closes whichever day is still open, which may be yesterday's
export const closeDrawer = (token, countedCash) =>
  request("/drawer/close", { method: "POST", token, body: { countedCash } });

// Admin only: the owner taking cash out of the drawer
export const takeCashOut = (token, amount, note) =>
  request("/drawer/withdrawals", {
    method: "POST",
    token,
    body: { amount, note },
  });

// Admin only. from and to are days like "2026-10-05"; newest day first.
export const getDrawerDays = (token, from, to) =>
  request(`/drawer?from=${from}&to=${to}`, { token });
