import { prisma } from "../lib/prisma.js";
import { readId } from "../lib/params.js";

// "+251 911 234 567", "0911234567" and "911234567" are the same phone.
// Everything is stored the first way, without spaces: "+251911234567".
function cleanPhone(value) {
  if (typeof value !== "string") return null;

  let phone = value.replace(/[\s\-()]/g, "");

  if (/^0\d{9}$/.test(phone)) phone = `+251${phone.slice(1)}`;
  else if (/^251\d{9}$/.test(phone)) phone = `+${phone}`;
  else if (/^[79]\d{8}$/.test(phone)) phone = `+251${phone}`;

  return /^\+?\d{9,13}$/.test(phone) ? phone : null;
}

// Checks the fields that were sent and returns { data } ready for Prisma,
// or { error } with a message for the person typing.
function readCustomerFields(body, { partial }) {
  const { name, phone, email, address } = body ?? {};
  const data = {};

  if (name !== undefined || !partial) {
    if (typeof name !== "string" || name.trim() === "") {
      return { error: "Customer name is required." };
    }
    data.name = name.trim();
  }

  if (phone !== undefined || !partial) {
    const cleaned = cleanPhone(phone);
    if (!cleaned) {
      return { error: "Phone must be 9 to 13 digits, for example 0911234567." };
    }
    data.phone = cleaned;
  }

  if (email !== undefined) {
    const trimmed = typeof email === "string" ? email.trim() : "";
    if (trimmed !== "" && !trimmed.includes("@")) {
      return { error: "Email must contain @." };
    }
    data.email = trimmed || null;
  }

  if (address !== undefined) {
    data.address = typeof address === "string" && address.trim() ? address.trim() : null;
  }

  if (Object.keys(data).length === 0) {
    return { error: "Send a name, phone, email or address to change." };
  }

  return { data };
}

// What the Customer page shows next to each customer's orders
const withOrders = {
  orders: {
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      status: true,
      total: true,
      createdAt: true,
      lines: { select: { quantity: true } },
      payments: { select: { amount: true } },
    },
  },
};

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

// Adds the totals the page shows. They are worked out, never stored.
function toJson({ orders = [], ...customer }) {
  const counted = orders.filter((order) => order.status !== "CANCELED");
  const paid = sum(counted.flatMap((order) => order.payments.map((p) => p.amount)));
  const billed = sum(counted.map((order) => order.total));

  return {
    ...customer,
    totalOrders: counted.length,
    totalSpent: paid,
    amountOwed: Math.max(0, billed - paid),
    orders: orders.map((order) => ({
      id: order.id,
      code: order.code,
      status: order.status.toLowerCase(),
      total: order.total,
      items: sum(order.lines.map((line) => line.quantity)),
      createdAt: order.createdAt,
    })),
  };
}

// GET /api/customers?search=  ->  [customer], newest first
export async function listCustomers(req, res) {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  // For phones, ignore spaces and a leading 0 or +251 so any way of typing matches
  const digits = search.replace(/[\s\-()]/g, "").replace(/^(\+?251|0)/, "");

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          ...(/^\d+$/.test(digits) ? [{ phone: { contains: digits } }] : []),
        ],
      }
    : {};

  const customers = await prisma.customer.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: withOrders,
  });

  res.json(customers.map(toJson));
}

// GET /api/customers/:id  ->  customer
export async function getCustomer(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: withOrders,
  });

  if (!customer) return res.status(404).json({ error: "Not found." });

  res.json(toJson(customer));
}

// POST /api/customers  { name, phone, email?, address? }  ->  customer
export async function createCustomer(req, res) {
  const { data, error } = readCustomerFields(req.body, { partial: false });
  if (error) return res.status(400).json({ error });

  const customer = await prisma.customer.create({ data });

  res.status(201).json(toJson(customer));
}

// PATCH /api/customers/:id  { name?, phone?, email?, address? }  ->  customer
export async function updateCustomer(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const { data, error } = readCustomerFields(req.body, { partial: true });
  if (error) return res.status(400).json({ error });

  const customer = await prisma.customer.update({
    where: { id },
    data,
    include: withOrders,
  });

  res.json(toJson(customer));
}

// DELETE /api/customers/:id  (admin)  ->  204
// A customer with orders is never deleted: their orders and payments must stay.
export async function deleteCustomer(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const orders = await prisma.order.count({ where: { customerId: id } });
  if (orders > 0) {
    return res
      .status(409)
      .json({ error: "This customer has orders, so they can't be deleted." });
  }

  await prisma.customer.delete({ where: { id } });

  res.status(204).end();
}
