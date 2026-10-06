// Turns the app's different order shapes into the one shape <Receipt>
// and <GarmentTags> print. Keeps the modals free of receipt layout.

import { t } from "../../i18n";

const SHOP = {
  name: "NILE WASH",
  tagline: t("Laundry & Dry Cleaning"),
  contact: t("Bole, Addis Ababa · +251 911 000 000"),
};

export const money = (value) =>
  `${(Number(value) || 0).toLocaleString()} ${t("Birr")}`;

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
  if (method === "cash") return t("Cash");
  if (method === "bank")
    return bank ? `${t("Bank transfer")} (${t(bank)})` : t("Bank transfer");
  if (method === "later") return t("Pay later");
  return "";
};

// Item, service and colour names are saved in English; translate on paper
const labelParts = (line) =>
  [line.serviceLabel, line.colorLabel]
    .filter((part) => part && part !== "—")
    .map((part) => t(part));

const toLine = (line) => {
  const price =
    line.unitPrice != null
      ? `${line.qty} × ${money(line.unitPrice)}`
      : `${t("Qty")} ${line.qty}`;

  return {
    name: t(line.itemLabel),
    detail: [...labelParts(line), price].join(" · "),
    note: line.note || "",
    amount: money(line.lineTotal),
  };
};

const settled = (balanceDue) =>
  balanceDue > 0
    ? `${t("BALANCE DUE")} ${money(balanceDue)}`
    : t("PAID IN FULL");

// Order just taken in the New Order modal
export const receiptFromNewOrder = (order) => {
  const now = new Date();
  const isExpress = order.serviceType === "express";

  return {
    shop: SHOP,
    title: t("Receipt"),
    orderId: order.orderId,
    meta: [
      [t("Date"), `${formatDate(now)}, ${formatTime(now)}`],
      order.pickupDate && [t("Pickup"), formatPickup(order.pickupDate)],
      [t("Service"), isExpress ? t("Express") : t("Regular")],
    ].filter(Boolean),
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    itemsHeading: t("Items"),
    lines: order.lines.map(toLine),
    totals: [
      [t("Subtotal"), money(order.subtotal)],
      isExpress && [
        `${t("Express")} ×${order.expressMultiplier ?? 1.5}`,
        `+${money(order.total - order.subtotal)}`,
      ],
    ].filter(Boolean),
    total: [t("Total"), money(order.total)],
    payment: [
      [t("Method"), payMethodLabel(order.payMethod, order.selectedBank)],
      [t("Paid"), money(order.paidNow)],
      order.change > 0 && [t("Change"), money(order.change)],
    ].filter(Boolean),
    stamp: settled(order.balanceDue),
    footer: [
      t("Thank you for choosing Nile Wash."),
      t("Please keep this receipt for pickup."),
    ],
  };
};

// Existing order, as shown in Order Details
export const receiptFromDetailOrder = (order) => {
  const isExpress = order.serviceType === "express";

  return {
    shop: SHOP,
    title: t("Receipt"),
    orderId: order.id,
    meta: [
      [t("Created"), [order.createdDate, order.createdTime].filter(Boolean).join(", ")],
      order.pickupDate && order.pickupDate !== "—" && [t("Pickup"), order.pickupDate],
      [t("Service"), isExpress ? t("Express") : t("Regular")],
    ].filter(Boolean),
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    itemsHeading: t("Items"),
    lines: order.items.map(toLine),
    totals: [
      [t("Subtotal"), money(order.subtotal)],
      isExpress && [t("Express"), `+${money(order.total - order.subtotal)}`],
    ].filter(Boolean),
    total: [t("Total"), money(order.total)],
    payment: [[t("Paid to date"), money(order.paidNow)]],
    stamp: settled(order.balanceDue),
    footer: [t("Thank you for choosing Nile Wash.")],
  };
};

// Order being handed over in the Pickup modal
export const receiptFromPickup = (order) => {
  const now = new Date();

  return {
    shop: SHOP,
    title: t("Pickup receipt"),
    orderId: order.id,
    meta: [[t("Picked up"), `${formatDate(now)}, ${formatTime(now)}`]],
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    itemsHeading: t("Items collected"),
    lines: order.items.map(toLine),
    totals: [],
    total: [t("Order total"), money(order.total)],
    payment: [
      [t("Previously paid"), money(order.paidNow)],
      order.finalPayment > 0 && [t("Paid at pickup"), money(order.finalPayment)],
    ].filter(Boolean),
    stamp: settled(order.finalBalanceDue),
    signature: true,
    footer: [t("Thank you for choosing Nile Wash."), t("See you next time.")],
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
        item: t(line.itemLabel),
        service: labelParts(line).join(" · "),
        note: line.note || "",
        customer: customerName,
      })),
    );
