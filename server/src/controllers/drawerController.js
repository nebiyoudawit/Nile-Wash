import { prisma } from "../lib/prisma.js";
import { addDays, dayEnd, dayStart, isDay, shopDay } from "../lib/shopDay.js";

const isAmount = (value) => Number.isInteger(value) && value >= 0;

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

const paymentsBetween = (from, to) =>
  prisma.payment.findMany({
    where: { createdAt: { gte: dayStart(from), lt: dayEnd(to) } },
    orderBy: { createdAt: "desc" },
    include: {
      account: { select: { id: true, name: true } },
      order: { select: { code: true } },
    },
  });

// The numbers for one shop day. Only the opening balance and the counted
// cash are stored; everything else is added up from that day's payments.
function summarize(day, drawer, payments) {
  const cashIn = sum(payments.filter((p) => p.method === "CASH").map((p) => p.amount));

  const byAccount = new Map();
  for (const payment of payments) {
    if (payment.method !== "TRANSFER") continue;

    const key = payment.accountId ?? 0;
    const row = byAccount.get(key) ?? {
      accountId: payment.accountId,
      name: payment.account?.name ?? "Transfer",
      total: 0,
      count: 0,
    };

    row.total += payment.amount;
    row.count += 1;
    byAccount.set(key, row);
  }

  const transfers = [...byAccount.values()];
  const transferTotal = sum(transfers.map((t) => t.total));
  const openingBalance = drawer?.openingBalance ?? 0;
  const expectedCash = openingBalance + cashIn;
  const countedCash = drawer?.countedCash ?? null;

  return {
    date: day,
    opened: Boolean(drawer),
    openingBalance,
    countedCash,
    reconciled: drawer?.reconciled ?? false,
    cashIn,
    cashCount: payments.filter((p) => p.method === "CASH").length,
    transfers,
    transferTotal,
    total: cashIn + transferTotal,
    expectedCash,
    difference: countedCash === null ? null : countedCash - expectedCash,
  };
}

const drawerFor = (day) => prisma.drawerDay.findUnique({ where: { date: new Date(day) } });

// Today's summary plus the list of today's payments, for the Drawer page
async function todayJson() {
  const day = shopDay();
  const [drawer, payments] = await Promise.all([drawerFor(day), paymentsBetween(day, day)]);

  return {
    ...summarize(day, drawer, payments),
    payments: payments.map((payment) => ({
      id: payment.id,
      createdAt: payment.createdAt,
      orderCode: payment.order.code,
      method: payment.method,
      accountName: payment.account?.name ?? null,
      amount: payment.amount,
    })),
  };
}

// GET /api/drawer/today  ->  today's numbers and payments
export async function getToday(req, res) {
  res.json(await todayJson());
}

// POST /api/drawer/open  { openingBalance }  ->  today's numbers
export async function openDrawer(req, res) {
  const { openingBalance } = req.body ?? {};

  if (!isAmount(openingBalance)) {
    return res.status(400).json({ error: "Opening balance must be a whole number of Birr, 0 or more." });
  }

  const day = shopDay();

  if (await drawerFor(day)) {
    return res.status(409).json({ error: "Today's drawer is already open." });
  }

  await prisma.drawerDay.create({ data: { date: new Date(day), openingBalance } });

  res.status(201).json(await todayJson());
}

// PATCH /api/drawer/today  { openingBalance }  (admin)  ->  today's numbers
// Corrects a mistyped opening balance, until the day is closed.
export async function correctOpening(req, res) {
  const { openingBalance } = req.body ?? {};

  if (!isAmount(openingBalance)) {
    return res.status(400).json({ error: "Opening balance must be a whole number of Birr, 0 or more." });
  }

  const drawer = await drawerFor(shopDay());

  if (!drawer) {
    return res.status(409).json({ error: "Today's drawer hasn't been opened yet." });
  }
  if (drawer.reconciled) {
    return res.status(409).json({ error: "Today's drawer is already closed." });
  }

  await prisma.drawerDay.update({ where: { id: drawer.id }, data: { openingBalance } });

  res.json(await todayJson());
}

// POST /api/drawer/close  { countedCash }  ->  today's numbers
export async function closeDrawer(req, res) {
  const { countedCash } = req.body ?? {};

  if (!isAmount(countedCash)) {
    return res.status(400).json({ error: "Counted cash must be a whole number of Birr, 0 or more." });
  }

  const drawer = await drawerFor(shopDay());

  if (!drawer) {
    return res.status(409).json({ error: "Today's drawer hasn't been opened yet." });
  }
  if (drawer.reconciled) {
    return res.status(409).json({ error: "Today's drawer is already closed." });
  }

  await prisma.drawerDay.update({
    where: { id: drawer.id },
    data: { countedCash, reconciled: true },
  });

  res.json(await todayJson());
}

// GET /api/drawer?from=&to=  (admin)  ->  [day], newest first
// One row per shop day in the range. Defaults to the last 7 days.
export async function listDays(req, res) {
  const to = isDay(req.query.to) ? req.query.to : shopDay();
  const from = isDay(req.query.from) ? req.query.from : addDays(to, -6);

  if (from > to || addDays(from, 366) < to) {
    return res.status(400).json({ error: "Choose a date range of up to one year." });
  }

  const [drawers, payments] = await Promise.all([
    prisma.drawerDay.findMany({
      where: { date: { gte: new Date(from), lte: new Date(to) } },
    }),
    paymentsBetween(from, to),
  ]);

  const days = [];

  for (let day = to; day >= from; day = addDays(day, -1)) {
    days.push(
      summarize(
        day,
        drawers.find((d) => d.date.toISOString().slice(0, 10) === day),
        payments.filter((p) => shopDay(p.createdAt) === day),
      ),
    );
  }

  res.json(days);
}
