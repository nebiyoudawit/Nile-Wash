import ExcelJS from "exceljs";
import { prisma } from "../lib/prisma.js";
import { addDays, dayEnd, dayStart, shopDay } from "../lib/shopDay.js";
import { expenseDates } from "./expenseController.js";
import { readRange, unpaidBalance } from "./reportController.js";

// Builds the Excel workbook the owner hands to the accountant: every payment
// in, every cash withdrawal out, and the orders behind them, for one date range.

const BIRR = '#,##0 "Br"';
const DATE = "yyyy-mm-dd";
const DATE_TIME = "yyyy-mm-dd hh:mm";

const between = (from, to) => ({ gte: dayStart(from), lt: dayEnd(to) });

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

// Excel has no time zones, so times are written as Addis Ababa wall-clock time
const addisTime = (date) => new Date(date.getTime() + 3 * 60 * 60 * 1000);

const asDate = (day) => new Date(`${day}T00:00:00Z`);

// "UTILITIES" -> "Utilities"
const categoryLabel = (category) => category.charAt(0) + category.slice(1).toLowerCase();

const columnLetter = (index) => String.fromCharCode(64 + index);

// Adds a sheet with a bold frozen header, a filter on every column and,
// when asked, a totals row of SUM formulas under the money columns.
function addSheet(workbook, name, columns, rows, totalKeys = []) {
  const sheet = workbook.addWorksheet(name, {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = columns.map(({ header, key, width, format }) => ({
    header,
    key,
    width,
    style: format ? { numFmt: format } : {},
  }));

  sheet.addRows(rows);

  const header = sheet.getRow(1);
  header.font = { bold: true };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE8EEF4" } };

  sheet.autoFilter = { from: "A1", to: `${columnLetter(columns.length)}1` };

  if (rows.length > 0 && totalKeys.length > 0) {
    const last = rows.length + 1;
    const totals = sheet.addRow({});

    totals.getCell(1).value = "Total";

    for (const key of totalKeys) {
      const letter = columnLetter(columns.findIndex((c) => c.key === key) + 1);
      totals.getCell(letter).value = { formula: `SUM(${letter}2:${letter}${last})` };
    }

    totals.font = { bold: true };
  }

  return sheet;
}

// GET /api/reports/export?from=&to=  (admin)  ->  an .xlsx file
export async function exportReport(req, res) {
  const range = readRange(req.query);
  if (range.error) return res.status(400).json({ error: range.error });

  const { from, to } = range;

  const [payments, orders, withdrawals, drawers, lines, canceled, unpaid, expenses] = await Promise.all([
    prisma.payment.findMany({
      where: { createdAt: between(from, to) },
      orderBy: { createdAt: "asc" },
      include: {
        account: { select: { name: true } },
        order: {
          select: { code: true, customer: { select: { name: true, phone: true } } },
        },
      },
    }),
    prisma.order.findMany({
      where: { createdAt: between(from, to) },
      orderBy: { createdAt: "asc" },
      include: {
        customer: { select: { name: true, phone: true } },
        payments: { select: { amount: true } },
      },
    }),
    prisma.cashWithdrawal.findMany({
      where: { createdAt: between(from, to) },
      orderBy: { createdAt: "asc" },
      include: { user: { select: { name: true } } },
    }),
    prisma.drawerDay.findMany({
      where: { date: { gte: asDate(from), lte: asDate(to) } },
    }),
    prisma.orderLine.groupBy({
      by: ["itemName", "serviceName"],
      where: { order: { status: { not: "CANCELED" }, createdAt: between(from, to) } },
      _sum: { quantity: true, lineTotal: true },
      orderBy: [{ itemName: "asc" }, { serviceName: "asc" }],
    }),
    prisma.order.count({ where: { status: "CANCELED", createdAt: between(from, to) } }),
    unpaidBalance(),
    prisma.expense.findMany({
      where: { date: expenseDates(from, to) },
      orderBy: [{ date: "asc" }, { id: "asc" }],
      include: { user: { select: { name: true } } },
    }),
  ]);

  const kept = orders.filter((order) => order.status !== "CANCELED");
  const revenue = sum(payments.map((p) => p.amount));
  const cash = sum(payments.filter((p) => p.method === "CASH").map((p) => p.amount));
  const withdrawn = sum(withdrawals.map((w) => w.amount));
  const spent = sum(expenses.map((e) => e.amount));

  const byCategory = new Map();
  for (const expense of expenses) {
    const label = categoryLabel(expense.category);
    byCategory.set(label, (byCategory.get(label) ?? 0) + expense.amount);
  }

  const byAccount = new Map();
  for (const payment of payments) {
    if (payment.method !== "TRANSFER") continue;

    const name = payment.account?.name ?? "Transfer";
    byAccount.set(name, (byAccount.get(name) ?? 0) + payment.amount);
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Nile Wash";
  workbook.created = new Date();

  // 1. Summary
  const summary = workbook.addWorksheet("Summary");
  summary.columns = [{ width: 34 }, { width: 22 }];

  const money = (label, value) => {
    const row = summary.addRow([label, value]);
    row.getCell(2).numFmt = BIRR;
    return row;
  };

  summary.addRow(["Nile Wash: financial report"]).font = { bold: true, size: 14 };
  summary.addRow(["Period", `${from} to ${to}`]);
  summary.addRow(["Generated", addisTime(new Date())]).getCell(2).numFmt = DATE_TIME;
  summary.addRow([]);

  summary.addRow(["Money in"]).font = { bold: true };
  money("Revenue received (all payments)", revenue).font = { bold: true };
  money("Cash", cash);
  for (const [name, amount] of byAccount) money(name, amount);
  summary.addRow([]);

  summary.addRow(["Expenses"]).font = { bold: true };
  money("Total expenses", spent).font = { bold: true };
  for (const [label, amount] of byCategory) money(label, amount);
  summary.addRow([]);

  money("Profit (revenue received minus expenses)", revenue - spent).font = { bold: true };
  summary.addRow([]);

  summary.addRow(["Drawer"]).font = { bold: true };
  money("Cash taken out of the drawer", withdrawn);
  summary.addRow([]);

  summary.addRow(["Orders"]).font = { bold: true };
  summary.addRow(["Orders created", kept.length]);
  summary.addRow(["Orders canceled", canceled]);
  money("Average order value", kept.length > 0 ? Math.round(revenue / kept.length) : 0);
  money("Value of orders created", sum(kept.map((o) => o.total)));
  summary.addRow([]);
  money(`Unpaid by customers (as of ${shopDay()})`, unpaid);

  // 2. Payments: money in
  addSheet(
    workbook,
    "Payments",
    [
      { header: "Date and time", key: "at", width: 18, format: DATE_TIME },
      { header: "Order", key: "order", width: 11 },
      { header: "Customer", key: "customer", width: 24 },
      { header: "Phone", key: "phone", width: 16 },
      { header: "Method", key: "method", width: 11 },
      { header: "Account", key: "account", width: 16 },
      { header: "Amount", key: "amount", width: 14, format: BIRR },
      { header: "Note", key: "note", width: 28 },
    ],
    payments.map((p) => ({
      at: addisTime(p.createdAt),
      order: p.order.code,
      customer: p.order.customer.name,
      phone: p.order.customer.phone,
      method: p.method === "CASH" ? "Cash" : "Transfer",
      account: p.account?.name ?? "",
      amount: p.amount,
      note: p.note ?? "",
    })),
    ["amount"],
  );

  // 3. Orders
  addSheet(
    workbook,
    "Orders",
    [
      { header: "Date and time", key: "at", width: 18, format: DATE_TIME },
      { header: "Order", key: "code", width: 11 },
      { header: "Customer", key: "customer", width: 24 },
      { header: "Phone", key: "phone", width: 16 },
      { header: "Service type", key: "serviceType", width: 13 },
      { header: "Status", key: "status", width: 12 },
      { header: "Subtotal", key: "subtotal", width: 13, format: BIRR },
      { header: "Total", key: "total", width: 13, format: BIRR },
      { header: "Paid", key: "paid", width: 13, format: BIRR },
      { header: "Balance", key: "balance", width: 13, format: BIRR },
    ],
    orders.map((o) => {
      const paid = sum(o.payments.map((p) => p.amount));
      const owed = o.status === "CANCELED" ? 0 : Math.max(0, o.total - paid);

      return {
        at: addisTime(o.createdAt),
        code: o.code,
        customer: o.customer.name,
        phone: o.customer.phone,
        serviceType: o.serviceType === "EXPRESS" ? "Express" : "Regular",
        status: o.status.charAt(0) + o.status.slice(1).toLowerCase(),
        subtotal: o.subtotal,
        total: o.total,
        paid,
        balance: owed,
      };
    }),
    ["subtotal", "total", "paid", "balance"],
  );

  // 4. Daily
  const daily = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const dayPayments = payments.filter((p) => shopDay(p.createdAt) === day);
    const drawer = drawers.find((d) => d.date.toISOString().slice(0, 10) === day);
    const dayCash = sum(dayPayments.filter((p) => p.method === "CASH").map((p) => p.amount));
    const dayRevenue = sum(dayPayments.map((p) => p.amount));
    const dayOut = sum(
      withdrawals.filter((w) => shopDay(w.createdAt) === day).map((w) => w.amount),
    );
    const counted = drawer?.countedCash ?? null;

    daily.push({
      day: asDate(day),
      orders: kept.filter((o) => shopDay(o.createdAt) === day).length,
      revenue: dayRevenue,
      cash: dayCash,
      transfers: dayRevenue - dayCash,
      withdrawals: dayOut,
      opening: drawer ? drawer.openingBalance : null,
      counted,
      difference:
        drawer && counted !== null ? counted - (drawer.openingBalance + dayCash - dayOut) : null,
    });
  }

  addSheet(
    workbook,
    "Daily",
    [
      { header: "Date", key: "day", width: 13, format: DATE },
      { header: "Orders", key: "orders", width: 9 },
      { header: "Revenue", key: "revenue", width: 14, format: BIRR },
      { header: "Cash", key: "cash", width: 14, format: BIRR },
      { header: "Transfers", key: "transfers", width: 14, format: BIRR },
      { header: "Cash taken out", key: "withdrawals", width: 15, format: BIRR },
      { header: "Drawer opening", key: "opening", width: 15, format: BIRR },
      { header: "Drawer counted", key: "counted", width: 15, format: BIRR },
      { header: "Difference", key: "difference", width: 13, format: BIRR },
    ],
    daily,
    ["orders", "revenue", "cash", "transfers", "withdrawals"],
  );

  // 5. Sales by item and service
  addSheet(
    workbook,
    "Sales by item",
    [
      { header: "Item", key: "item", width: 20 },
      { header: "Service", key: "service", width: 18 },
      { header: "Quantity", key: "quantity", width: 11 },
      { header: "Sales", key: "sales", width: 14, format: BIRR },
    ],
    lines.map((line) => ({
      item: line.itemName,
      service: line.serviceName,
      quantity: line._sum.quantity ?? 0,
      sales: line._sum.lineTotal ?? 0,
    })),
    ["quantity", "sales"],
  );

  // 6. Cash withdrawals: money out
  addSheet(
    workbook,
    "Cash withdrawals",
    [
      { header: "Date and time", key: "at", width: 18, format: DATE_TIME },
      { header: "Amount", key: "amount", width: 14, format: BIRR },
      { header: "Taken by", key: "by", width: 18 },
      { header: "Note", key: "note", width: 34 },
    ],
    withdrawals.map((w) => ({
      at: addisTime(w.createdAt),
      amount: w.amount,
      by: w.user?.name ?? "",
      note: w.note ?? "",
    })),
    ["amount"],
  );

  // 7. Expenses: what the shop spent
  addSheet(
    workbook,
    "Expenses",
    [
      { header: "Date", key: "date", width: 13, format: DATE },
      { header: "Category", key: "category", width: 16 },
      { header: "Amount", key: "amount", width: 14, format: BIRR },
      { header: "Recorded by", key: "by", width: 18 },
      { header: "Note", key: "note", width: 34 },
    ],
    expenses.map((e) => ({
      date: e.date,
      category: categoryLabel(e.category),
      amount: e.amount,
      by: e.user?.name ?? "",
      note: e.note ?? "",
    })),
    ["amount"],
  );

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="nile-wash-report_${from}_to_${to}.xlsx"`,
  );

  await workbook.xlsx.write(res);
  res.end();
}
