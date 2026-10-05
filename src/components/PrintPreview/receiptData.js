// Turns the app's different order shapes into the one shape <Receipt>
// and <GarmentTags> print. Keeps the modals free of receipt layout.

const SHOP = {
  name: "NILE WASH",
  tagline: "Laundry & Dry Cleaning",
  contact: "Bole, Addis Ababa · +251 911 000 000",
};

export const money = (value) => `${(Number(value) || 0).toLocaleString()} Birr`;

const formatDate = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatTime = (date) =>
  date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

// "2026-10-05" -> "05 Oct 2026"; anything else is shown as given
const formatPickup = (value) => {
  if (!value) return "";
  const [y, m, d] = String(value).split("-").map(Number);
  return y && m && d ? formatDate(new Date(y, m - 1, d)) : String(value);
};

const payMethodLabel = (method, bank) => {
  if (method === "cash") return "Cash";
  if (method === "bank") return bank ? `Bank transfer (${bank})` : "Bank transfer";
  if (method === "later") return "Pay later";
  return "";
};

const toLine = (line) => {
  const parts = [line.serviceLabel, line.colorLabel].filter(
    (part) => part && part !== "—",
  );
  const price =
    line.unitPrice != null ? `${line.qty} × ${money(line.unitPrice)}` : `Qty ${line.qty}`;

  return {
    name: line.itemLabel,
    detail: [...parts, price].join(" · "),
    note: line.note || "",
    amount: money(line.lineTotal),
  };
};

const settled = (balanceDue) =>
  balanceDue > 0 ? `BALANCE DUE ${money(balanceDue)}` : "PAID IN FULL";

// Order just taken in the New Order modal
export const receiptFromNewOrder = (order) => {
  const now = new Date();
  const isExpress = order.serviceType === "express";

  return {
    shop: SHOP,
    title: "Receipt",
    orderId: order.orderId,
    meta: [
      ["Date", `${formatDate(now)}, ${formatTime(now)}`],
      order.pickupDate && ["Pickup", formatPickup(order.pickupDate)],
      ["Service", isExpress ? "Express" : "Regular"],
    ].filter(Boolean),
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    itemsHeading: "Items",
    lines: order.lines.map(toLine),
    totals: [
      ["Subtotal", money(order.subtotal)],
      isExpress && [
        `Express ×${order.expressMultiplier ?? 1.5}`,
        `+${money(order.total - order.subtotal)}`,
      ],
    ].filter(Boolean),
    total: ["Total", money(order.total)],
    payment: [
      ["Method", payMethodLabel(order.payMethod, order.selectedBank)],
      ["Paid", money(order.paidNow)],
      order.change > 0 && ["Change", money(order.change)],
    ].filter(Boolean),
    stamp: settled(order.balanceDue),
    footer: ["Thank you for choosing Nile Wash.", "Please keep this receipt for pickup."],
  };
};

// Existing order, as shown in Order Details
export const receiptFromDetailOrder = (order) => {
  const isExpress = order.serviceType === "express";

  return {
    shop: SHOP,
    title: "Receipt",
    orderId: order.id,
    meta: [
      ["Created", [order.createdDate, order.createdTime].filter(Boolean).join(", ")],
      order.pickupDate && order.pickupDate !== "—" && ["Pickup", order.pickupDate],
      ["Service", isExpress ? "Express" : "Regular"],
    ].filter(Boolean),
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    itemsHeading: "Items",
    lines: order.items.map(toLine),
    totals: [
      ["Subtotal", money(order.subtotal)],
      isExpress && ["Express", `+${money(order.total - order.subtotal)}`],
    ].filter(Boolean),
    total: ["Total", money(order.total)],
    payment: [["Paid to date", money(order.paidNow)]],
    stamp: settled(order.balanceDue),
    footer: ["Thank you for choosing Nile Wash."],
  };
};

// Order being handed over in the Pickup modal
export const receiptFromPickup = (order) => {
  const now = new Date();

  return {
    shop: SHOP,
    title: "Pickup receipt",
    orderId: order.id,
    meta: [["Picked up", `${formatDate(now)}, ${formatTime(now)}`]],
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    itemsHeading: "Items collected",
    lines: order.items.map(toLine),
    totals: [],
    total: ["Order total", money(order.total)],
    payment: [
      ["Previously paid", money(order.paidNow)],
      order.finalPayment > 0 && ["Paid at pickup", money(order.finalPayment)],
    ].filter(Boolean),
    stamp: settled(order.finalBalanceDue),
    signature: true,
    footer: ["Thank you for choosing Nile Wash.", "See you next time."],
  };
};

// One tag per piece: 3 shirts -> tags 1/3, 2/3, 3/3
export const tagsFromLines = (orderId, customerName, lines = []) =>
  lines
    .filter((line) => line.unitPrice != null || line.itemLabel !== "Laundry items")
    .flatMap((line) =>
      Array.from({ length: Number(line.qty) || 0 }, (_, i) => ({
        orderId,
        count: `${i + 1}/${line.qty}`,
        item: line.itemLabel,
        service: [line.serviceLabel, line.colorLabel]
          .filter((part) => part && part !== "—")
          .join(" · "),
        note: line.note || "",
        customer: customerName,
      })),
    );
