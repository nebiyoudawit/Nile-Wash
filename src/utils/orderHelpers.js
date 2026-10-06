// Shared helpers for order lists: next step, due dates, payment and search.

import { t } from "../i18n";

export const NEXT_STEP = {
  new: { status: "washing", label: t("Start washing") },
  washing: { status: "ready", label: t("Mark ready") },
  ready: { status: "delivered", label: t("Hand over") },
};

const OPEN_STATUSES = ["new", "washing", "ready"];

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

// "YYYY-MM-DD" for today plus `offset` days (negative = in the past)
export const dayFromToday = (offset = 0) => {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() + offset);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

export const isOpenOrder = (order) => OPEN_STATUSES.includes(order.status);

// Whole days until the order is due; negative when late, null when unknown
export const daysUntilDue = (order) => {
  if (!order.dueDate) return null;
  const [y, m, d] = order.dueDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  const due = new Date(y, m - 1, d);
  return Math.round((due - startOfDay(new Date())) / DAY_MS);
};

export const isDueToday = (order) => daysUntilDue(order) === 0;

export const isOverdue = (order) => {
  const days = daysUntilDue(order);
  return days !== null && days < 0 && isOpenOrder(order);
};

// tone: "overdue" | "today" | "normal" | "none"
export const dueLabel = (order) => {
  const days = daysUntilDue(order);
  if (days === null || !isOpenOrder(order)) return { text: "—", tone: "none" };
  if (days === 0) return { text: t("Today"), tone: "today" };
  if (days === 1) return { text: t("Tomorrow"), tone: "normal" };
  if (days > 1) return { text: t("In {n} days", { n: days }), tone: "normal" };
  const late = -days;
  return { text: t(late === 1 ? "{n} day late" : "{n} days late", { n: late }), tone: "overdue" };
};

export const amountPaid = (order) =>
  Math.min(Number(order.total) || 0, Number(order.paid) || 0);

export const amountOwed = (order) =>
  Math.max(0, (Number(order.total) || 0) - amountPaid(order));

export const isUnpaid = (order) => amountOwed(order) > 0;

// tone: "paid" | "partial" | "unpaid"
export const paymentLabel = (order) => {
  const owed = amountOwed(order);
  if (owed === 0) return { text: t("Paid"), tone: "paid" };
  if (amountPaid(order) === 0) return { text: t("Unpaid"), tone: "unpaid" };
  return { text: t("{amount} Birr owed", { amount: owed }), tone: "partial" };
};

const formatDueDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return String(iso);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

// Turns an order from the shared list into the detailed shape the
// Order Details, Pickup and Take Payment modals show. Orders created in
// the app carry their lines; sample orders only have an item count, so
// they get one summary line.
export const toDetailOrder = (source) => {
  if (!source) return null;
  if (Array.isArray(source.items)) return source;

  const total = Number(source.total) || 0;
  const paid =
    source.paid === undefined && source.status === "delivered"
      ? total
      : Number(source.paid) || 0;
  const paidNow = Math.min(total, paid);
  const createdDate = source.createdDate || source.date || "Today";
  const hasLines = Array.isArray(source.lines) && source.lines.length > 0;

  return {
    id: source.id,
    customerId: source.customerId,
    customerName: source.customer || source.customerName || "",
    customerPhone: source.phone || source.customerPhone || "",
    status: source.status || "new",
    serviceType: source.serviceType || "regular",
    createdDate,
    createdTime: source.time || "",
    pickupDate: formatDueDate(source.dueDate) || source.pickupDate || "—",
    items: hasLines
      ? source.lines.map((line, i) => ({ ...line, id: line.id ?? i + 1 }))
      : [
          {
            id: 1,
            itemLabel: "Laundry items",
            serviceLabel: "—",
            qty: Number(source.items) || 0,
            unitPrice: null,
            lineTotal: total,
          },
        ],
    subtotal: Number(source.subtotal) || total,
    total,
    paidNow,
    balanceDue: total - paidNow,
    // Orders from the server carry their real payments
    paymentHistory: Array.isArray(source.payments)
      ? source.payments
      : paidNow > 0
        ? [
            {
              id: 1,
              date: createdDate,
              time: source.time || "",
              method: "Payment",
              amount: paidNow,
              note: "Paid at order creation",
            },
          ]
        : [],
  };
};

// Digits only, without the +251 country code or the leading 0,
// so "0955" and "+251 955" compare as the same number.
const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("251")) return digits.slice(3);
  if (digits.startsWith("0")) return digits.slice(1);
  return digits;
};

// Matches order number, customer name or phone
export const matchesSearch = (order, query) => {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return true;
  if (String(order.id).toLowerCase().includes(q)) return true;
  if (String(order.customer || "").toLowerCase().includes(q)) return true;
  if (/^[\d\s+()-]+$/.test(q)) {
    const phoneQuery = normalizePhone(q);
    if (phoneQuery && normalizePhone(order.phone).includes(phoneQuery)) {
      return true;
    }
  }
  return false;
};
