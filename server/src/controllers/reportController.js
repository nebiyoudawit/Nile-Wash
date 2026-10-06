import { prisma } from "../lib/prisma.js";
import { addDays, dayEnd, dayStart, isDay, shopDay } from "../lib/shopDay.js";
import { cashInDrawer } from "./drawerController.js";

// Ground rules for every number here:
// - Revenue is money actually received: the sum of payments in the range.
// - Sales by item or service come from order lines, and canceled orders
//   are left out.
// - Days are the shop's days in Addis Ababa time.

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

// Percent change from `before` to `now`; null when there is nothing to compare with
const change = (now, before) =>
  before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null;

const percentOf = (part, whole) =>
  whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0;

const between = (from, to) => ({ gte: dayStart(from), lt: dayEnd(to) });

const paymentsIn = (from, to) =>
  prisma.payment.findMany({
    where: { createdAt: between(from, to) },
    select: {
      amount: true,
      method: true,
      createdAt: true,
      account: { select: { name: true } },
    },
  });

// When each order in the range was created (canceled ones left out)
const orderDatesIn = (from, to) =>
  prisma.order.findMany({
    where: { status: { not: "CANCELED" }, createdAt: between(from, to) },
    select: { createdAt: true },
  });

const withdrawnIn = async (from, to) => {
  const total = await prisma.cashWithdrawal.aggregate({
    _sum: { amount: true },
    where: { createdAt: between(from, to) },
  });

  return total._sum.amount ?? 0;
};

// Expense dates are plain calendar days, kept at midnight UTC
const expensesIn = (from, to) =>
  prisma.expense.groupBy({
    by: ["category"],
    _sum: { amount: true },
    where: {
      date: { gte: new Date(`${from}T00:00:00Z`), lte: new Date(`${to}T00:00:00Z`) },
    },
  });

// What customers still owe on orders that aren't canceled
export async function unpaidBalance() {
  const [billed, paid] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELED" } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { order: { status: { not: "CANCELED" } } },
    }),
  ]);

  return Math.max(0, (billed._sum.total ?? 0) - (paid._sum.amount ?? 0));
}

// [{ method: "Cash" | account name, amount }], biggest first
function byMethod(payments) {
  const totals = new Map();

  for (const payment of payments) {
    const method = payment.method === "CASH" ? "Cash" : (payment.account?.name ?? "Transfer");
    totals.set(method, (totals.get(method) ?? 0) + payment.amount);
  }

  return [...totals]
    .map(([method, amount]) => ({ method, amount }))
    .sort((a, b) => b.amount - a.amount);
}

// One row per shop day from `from` to `to`, oldest first: { day, revenue, orders }
function perDay(payments, orders, from, to) {
  const revenue = new Map();
  const count = new Map();

  for (const payment of payments) {
    const day = shopDay(payment.createdAt);
    revenue.set(day, (revenue.get(day) ?? 0) + payment.amount);
  }

  for (const order of orders) {
    const day = shopDay(order.createdAt);
    count.set(day, (count.get(day) ?? 0) + 1);
  }

  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    days.push({ day, revenue: revenue.get(day) ?? 0, orders: count.get(day) ?? 0 });
  }

  return days;
}

// The same rows added up per calendar month: { day: "2026-10", revenue, orders }
function perMonth(daily) {
  const months = new Map();

  for (const row of daily) {
    const key = row.day.slice(0, 7);
    const month = months.get(key) ?? { day: key, revenue: 0, orders: 0 };

    month.revenue += row.revenue;
    month.orders += row.orders;
    months.set(key, month);
  }

  return [...months.values()];
}

const salesBy = (column, where) =>
  prisma.orderLine.groupBy({
    by: [column],
    where: { order: where },
    _sum: { lineTotal: true, quantity: true },
  });

// GET /api/reports/dashboard  (admin)  ->  everything on the Admin Dashboard
export async function getDashboard(req, res) {
  const today = shopDay();
  const yesterday = addDays(today, -1);
  const from = addDays(today, -89); // the chart can look back 90 days
  const monthFrom = addDays(today, -29);

  const lastMonth = {
    status: { not: "CANCELED" },
    createdAt: between(monthFrom, today),
  };

  const [payments, orders, statusCounts, pendingPickups, drawerCash, unpaid, items] =
    await Promise.all([
      paymentsIn(from, today),
      orderDatesIn(from, today),
      prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.order.count({ where: { status: "READY" } }),
      cashInDrawer(),
      unpaidBalance(),
      salesBy("itemName", lastMonth),
    ]);

  const daily = perDay(payments, orders, from, today);
  const todayRow = daily[daily.length - 1];
  const yesterdayRow = daily.find((row) => row.day === yesterday);

  const countOf = (status) =>
    statusCounts.find((row) => row.status === status)?._count._all ?? 0;

  res.json({
    today: {
      revenue: todayRow.revenue,
      orders: todayRow.orders,
      revenueChange: change(todayRow.revenue, yesterdayRow?.revenue ?? 0),
      ordersChange: change(todayRow.orders, yesterdayRow?.orders ?? 0),
      unpaidBalance: unpaid,
      cashInDrawer: drawerCash,
      pendingPickups,
    },
    // 90 shop days, oldest first; the page shows the last 7, 30 or all 90
    daily,
    orderStatus: ["NEW", "WASHING", "READY", "DELIVERED", "CANCELED"].map((status) => ({
      status: status.toLowerCase(),
      count: countOf(status),
    })),
    // The last 30 days
    paymentMethods: byMethod(payments.filter((p) => p.createdAt >= dayStart(monthFrom))),
    topItems: items
      .map((row) => ({
        item: row.itemName,
        quantity: row._sum.quantity ?? 0,
        revenue: row._sum.lineTotal ?? 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5),
  });
}

// Reads ?from=&to= (shop days). Defaults to this calendar month so far.
export function readRange(query) {
  const today = shopDay();
  const to = isDay(query.to) ? query.to : today;
  const from = isDay(query.from) ? query.from : `${to.slice(0, 7)}-01`;

  if (from > to) return { error: "The start date must be before the end date." };
  if (addDays(from, 366 * 2) < to) return { error: "Choose a range of up to two years." };

  // How many days the range covers, and the same number of days just before it
  const days = Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
  const beforeTo = addDays(from, -1);
  const beforeFrom = addDays(beforeTo, -(days - 1));

  return { from, to, days, beforeFrom, beforeTo };
}

// GET /api/reports/financial?from=&to=  (admin)
export async function getFinancial(req, res) {
  const range = readRange(req.query);
  if (range.error) return res.status(400).json({ error: range.error });

  const { from, to, days, beforeFrom, beforeTo } = range;

  const inRange = { status: { not: "CANCELED" }, createdAt: between(from, to) };

  const [
    payments,
    paymentsBefore,
    orders,
    ordersBefore,
    withdrawn,
    withdrawnBefore,
    services,
    items,
    expenseRows,
    expenseRowsBefore,
  ] = await Promise.all([
    paymentsIn(from, to),
    paymentsIn(beforeFrom, beforeTo),
    prisma.order.findMany({
      where: inRange,
      select: {
        createdAt: true,
        customer: { select: { id: true, name: true } },
        payments: { select: { amount: true } },
      },
    }),
    prisma.order.count({
      where: { status: { not: "CANCELED" }, createdAt: between(beforeFrom, beforeTo) },
    }),
    withdrawnIn(from, to),
    withdrawnIn(beforeFrom, beforeTo),
    salesBy("serviceName", inRange),
    salesBy("itemName", inRange),
    expensesIn(from, to),
    expensesIn(beforeFrom, beforeTo),
  ]);

  const expenses = sum(expenseRows.map((row) => row._sum.amount ?? 0));
  const expensesBefore = sum(expenseRowsBefore.map((row) => row._sum.amount ?? 0));

  const revenue = sum(payments.map((p) => p.amount));
  const revenueBefore = sum(paymentsBefore.map((p) => p.amount));
  const average = orders.length > 0 ? Math.round(revenue / orders.length) : 0;
  const averageBefore = ordersBefore > 0 ? Math.round(revenueBefore / ordersBefore) : 0;

  const daily = perDay(payments, orders, from, to);
  const serviceTotal = sum(services.map((s) => s._sum.lineTotal ?? 0));

  // One row per customer who ordered in the range
  const customers = new Map();
  for (const order of orders) {
    const row = customers.get(order.customer.id) ?? {
      name: order.customer.name,
      orders: 0,
      spent: 0,
      lastVisit: order.createdAt,
    };

    row.orders += 1;
    row.spent += sum(order.payments.map((p) => p.amount));
    if (order.createdAt > row.lastVisit) row.lastVisit = order.createdAt;

    customers.set(order.customer.id, row);
  }

  res.json({
    from,
    to,
    days,
    revenue,
    orders: orders.length,
    avgOrderValue: average,
    customers: customers.size,
    cashWithdrawn: withdrawn,
    // Profit is the money received minus what the shop spent, tax included
    expenses,
    profit: revenue - expenses,
    expensesByCategory: expenseRows
      .map((row) => ({
        category: row.category,
        amount: row._sum.amount ?? 0,
        percent: percentOf(row._sum.amount ?? 0, expenses),
      }))
      .sort((a, b) => b.amount - a.amount),
    // Against the same number of days just before this range
    changes: {
      revenue: change(revenue, revenueBefore),
      orders: change(orders.length, ordersBefore),
      avgOrderValue: change(average, averageBefore),
      cashWithdrawn: change(withdrawn, withdrawnBefore),
      expenses: change(expenses, expensesBefore),
    },
    // By day, or by month when the range is longer than about three months
    bucket: days > 92 ? "month" : "day",
    series: days > 92 ? perMonth(daily) : daily,
    byService: services
      .map((s) => ({
        service: s.serviceName,
        revenue: s._sum.lineTotal ?? 0,
        quantity: s._sum.quantity ?? 0,
        percent: percentOf(s._sum.lineTotal ?? 0, serviceTotal),
      }))
      .sort((a, b) => b.revenue - a.revenue),
    byItem: items
      .map((i) => ({
        item: i.itemName,
        revenue: i._sum.lineTotal ?? 0,
        quantity: i._sum.quantity ?? 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8),
    paymentMethods: byMethod(payments).map((m) => ({
      ...m,
      percent: percentOf(m.amount, revenue),
    })),
    topCustomers: [...customers.values()].sort((a, b) => b.spent - a.spent).slice(0, 5),
  });
}

const ACTIVITY_PAGE_SIZE = 8;

// GET /api/reports/activity?page=1  (any signed-in user)
//   ->  { items, page, totalPages, total }, newest status changes first
// Feeds "Recent Activity" on the front desk's dashboard.
export async function getActivity(req, res) {
  const asked = Number(req.query.page);
  const total = await prisma.orderStatusChange.count();
  const totalPages = Math.max(1, Math.ceil(total / ACTIVITY_PAGE_SIZE));

  // A page that isn't a number counts as the first; one past the end as the last
  const page = Number.isInteger(asked) && asked > 0 ? Math.min(asked, totalPages) : 1;

  const changes = await prisma.orderStatusChange.findMany({
    orderBy: [{ changedAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * ACTIVITY_PAGE_SIZE,
    take: ACTIVITY_PAGE_SIZE,
    include: {
      order: { select: { code: true, customer: { select: { name: true } } } },
    },
  });

  res.json({
    items: changes.map((entry) => ({
      id: entry.id,
      orderCode: entry.order.code,
      customerName: entry.order.customer.name,
      fromStatus: entry.fromStatus,
      toStatus: entry.toStatus,
      changedAt: entry.changedAt,
    })),
    page,
    totalPages,
    total,
  });
}
