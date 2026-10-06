import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { readId } from "../lib/params.js";

const STATUSES = ["NEW", "WASHING", "READY", "DELIVERED", "CANCELED"];

// The only way forward: one step at a time
const NEXT_STATUS = { NEW: "WASHING", WASHING: "READY", READY: "DELIVERED" };

const isPositiveInt = (value) => Number.isInteger(value) && value > 0;

const upper = (value) => (typeof value === "string" ? value.toUpperCase() : value);

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

// Everything the Order Details screen shows
const fullOrder = {
  customer: { select: { id: true, name: true, phone: true } },
  lines: { orderBy: { id: "asc" } },
  payments: {
    orderBy: { createdAt: "asc" },
    include: { account: { select: { id: true, name: true } } },
  },
  statusChanges: { orderBy: { changedAt: "asc" } },
};

// Adds paid and balance (worked out from the payments, never stored)
// and turns Decimal and Date columns into plain values.
function toJson(order) {
  const paid = sum(order.payments.map((payment) => payment.amount));

  return {
    ...order,
    expressRate: order.expressRate === null ? null : Number(order.expressRate),
    pickupDate: order.pickupDate ? order.pickupDate.toISOString().slice(0, 10) : null,
    paid,
    balance: Math.max(0, order.total - paid),
  };
}

// Checks a payment and returns { data } ready for Prisma or { error }.
// `max` is the most that can still be paid on the order.
async function readPayment(input, max) {
  const { accountId, amount, note } = input ?? {};
  const method = upper(input?.method);

  if (method !== "CASH" && method !== "TRANSFER") {
    return { error: "Payment method must be CASH or TRANSFER." };
  }

  if (!isPositiveInt(amount)) {
    return { error: "Payment amount must be a whole number of Birr above 0." };
  }

  if (amount > max) {
    return { error: `Payment can't be more than what is owed (${max} Birr).` };
  }

  const data = { method, amount };

  if (typeof note === "string" && note.trim()) data.note = note.trim();

  if (method === "CASH") {
    if (accountId != null) {
      return { error: "A cash payment can't have an account." };
    }
    return { data };
  }

  const account = isPositiveInt(accountId)
    ? await prisma.paymentAccount.findFirst({ where: { id: accountId, active: true } })
    : null;

  if (!account) {
    return { error: "Choose which account the transfer was sent to." };
  }

  return { data: { ...data, accountId } };
}

// POST /api/orders  ->  order
// { customerId, serviceType, pickupDate?, lines: [{ itemId, serviceId, quantity, color?, note? }], payment? }
// Prices are never taken from the request: they are read from the price list here.
export async function createOrder(req, res) {
  const { customerId, pickupDate, lines, payment } = req.body ?? {};
  const serviceType = upper(req.body?.serviceType ?? "REGULAR");

  const fail = (error) => res.status(400).json({ error });

  if (!isPositiveInt(customerId)) return fail("Choose a customer.");

  if (serviceType !== "REGULAR" && serviceType !== "EXPRESS") {
    return fail("Service type must be REGULAR or EXPRESS.");
  }

  let pickup = null;
  if (pickupDate != null && pickupDate !== "") {
    pickup = /^\d{4}-\d{2}-\d{2}$/.test(pickupDate) ? new Date(pickupDate) : null;
    if (!pickup || Number.isNaN(pickup.getTime())) {
      return fail("Pickup date must look like 2026-10-31.");
    }
  }

  if (!Array.isArray(lines) || lines.length === 0) {
    return fail("Add at least one item to the order.");
  }

  for (const line of lines) {
    if (!isPositiveInt(line?.itemId) || !isPositiveInt(line?.serviceId)) {
      return fail("Every line needs an item and a service.");
    }
    if (!isPositiveInt(line.quantity)) {
      return fail("Quantity must be a whole number above 0.");
    }
  }

  const [customer, items, services, expressSetting] = await Promise.all([
    prisma.customer.findUnique({ where: { id: customerId } }),
    prisma.item.findMany({
      where: { id: { in: lines.map((line) => line.itemId) }, active: true },
    }),
    prisma.service.findMany({
      where: { id: { in: lines.map((line) => line.serviceId) } },
    }),
    prisma.setting.findUnique({ where: { key: "expressMultiplier" } }),
  ]);

  if (!customer) return fail("That customer doesn't exist.");

  const lineData = [];

  for (const line of lines) {
    const item = items.find((i) => i.id === line.itemId);
    const service = services.find((s) => s.id === line.serviceId);

    if (!item) return fail("One of the items is no longer on the price list.");
    if (!service) return fail("One of the services doesn't exist.");

    const unitPrice = Math.round(item.price * Number(service.multiplier));

    lineData.push({
      itemId: item.id,
      serviceId: service.id,
      // Copied now, so renaming or repricing later doesn't change this order
      itemName: item.name,
      serviceName: service.name,
      quantity: line.quantity,
      unitPrice,
      lineTotal: unitPrice * line.quantity,
      color: typeof line.color === "string" && line.color.trim() ? line.color.trim() : null,
      note: typeof line.note === "string" && line.note.trim() ? line.note.trim() : null,
    });
  }

  const subtotal = sum(lineData.map((line) => line.lineTotal));
  const expressRate =
    serviceType === "EXPRESS" ? Number(expressSetting?.value ?? 1) : null;
  const total = expressRate ? Math.round(subtotal * expressRate) : subtotal;

  let paymentData = null;
  if (payment != null) {
    const checked = await readPayment(payment, total);
    if (checked.error) return fail(checked.error);
    paymentData = checked.data;
  }

  // All of it is saved together, or none of it
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        // The real code needs the id, which only exists after this insert
        code: `TMP-${randomUUID()}`,
        customerId,
        serviceType,
        expressRate,
        subtotal,
        total,
        pickupDate: pickup,
        lines: { create: lineData },
        statusChanges: { create: { toStatus: "NEW" } },
        payments: paymentData ? { create: paymentData } : undefined,
      },
    });

    return tx.order.update({
      where: { id: created.id },
      data: { code: `LS-${String(created.id).padStart(4, "0")}` },
      include: fullOrder,
    });
  });

  res.status(201).json(toJson(order));
}

const MAX_PAGE_SIZE = 200;

// GET /api/orders?status=&search=&customerId=&limit=&page=  ->  [order], newest first
// Each order comes with its lines, payments and history, as the screens need them.
// Without limit every match is sent. With limit (1 to 200) only that page is,
// and the X-Total-Count header says how many matches there are in all.
export async function listOrders(req, res) {
  const status = upper(req.query.status);
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const customerId = Number(req.query.customerId);

  const where = {};

  if (STATUSES.includes(status)) where.status = status;
  if (isPositiveInt(customerId)) where.customerId = customerId;

  if (search) {
    // For phones, ignore spaces and a leading 0 or +251 so any way of typing matches
    const digits = search.replace(/[\s\-()]/g, "").replace(/^(\+?251|0)/, "");

    where.OR = [
      { code: { contains: search, mode: "insensitive" } },
      { customer: { name: { contains: search, mode: "insensitive" } } },
      ...(/^\d+$/.test(digits) ? [{ customer: { phone: { contains: digits } } }] : []),
    ];
  }

  const limit = Number(req.query.limit);
  const page = Number(req.query.page);
  const paging = {};

  if (isPositiveInt(limit)) {
    paging.take = Math.min(limit, MAX_PAGE_SIZE);
    paging.skip = isPositiveInt(page) ? (page - 1) * paging.take : 0;

    res.setHeader("X-Total-Count", await prisma.order.count({ where }));
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: fullOrder,
    ...paging,
  });

  res.json(orders.map(toJson));
}

// GET /api/orders/:id  ->  order with lines, payments and status history
export async function getOrder(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const order = await prisma.order.findUnique({ where: { id }, include: fullOrder });

  if (!order) return res.status(404).json({ error: "Not found." });

  res.json(toJson(order));
}

// PATCH /api/orders/:id/status  { status }  ->  order
// Forward one step at a time, or cancel anything not yet delivered.
export async function changeOrderStatus(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const status = upper(req.body?.status);

  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: "That isn't an order status." });
  }

  const current = await prisma.order.findUnique({ where: { id } });

  if (!current) return res.status(404).json({ error: "Not found." });

  const allowed =
    status === NEXT_STATUS[current.status] ||
    (status === "CANCELED" && !["DELIVERED", "CANCELED"].includes(current.status));

  if (!allowed) {
    return res.status(400).json({
      error: `Can't move an order from ${current.status} to ${status}.`,
    });
  }

  const order = await prisma.order.update({
    where: { id },
    data: {
      status,
      // Written in the same step, so the history can never miss a change
      statusChanges: { create: { fromStatus: current.status, toStatus: status } },
    },
    include: fullOrder,
  });

  res.json(toJson(order));
}

// POST /api/orders/:id/payments  { method, accountId?, amount, note? }  ->  order
export async function addPayment(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  // Checked and saved in one step. The row lock makes a second payment for
  // the same order wait its turn, so a double click can never overpay.
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${id} FOR UPDATE`;

    const current = await tx.order.findUnique({
      where: { id },
      include: { payments: { select: { amount: true } } },
    });

    if (!current) return { status: 404, error: "Not found." };

    if (current.status === "CANCELED") {
      return { status: 400, error: "This order is canceled, so it can't take payments." };
    }

    const balance = current.total - sum(current.payments.map((p) => p.amount));

    if (balance <= 0) {
      return { status: 400, error: "This order is already fully paid." };
    }

    const { data, error } = await readPayment(req.body, balance);
    if (error) return { status: 400, error };

    const order = await tx.order.update({
      where: { id },
      data: { payments: { create: data } },
      include: fullOrder,
    });

    return { order };
  });

  if (result.error) return res.status(result.status).json({ error: result.error });

  res.status(201).json(toJson(result.order));
}
