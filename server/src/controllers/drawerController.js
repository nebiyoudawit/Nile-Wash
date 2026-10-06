import { prisma } from "../lib/prisma.js";
import { addDays, dayEnd, dayStart, isDay, shopDay } from "../lib/shopDay.js";

// How the drawer works:
// - Nobody types the opening cash. A day opens with what was counted when
//   the day before it was closed, minus anything the owner took out since.
//   Only the very first day ever asks for a number.
// - Expected cash = opening + cash payments that day − cash taken out while open.
// - Closing records the counted cash. The gap to expected is the difference.

const isAmount = (value) => Number.isInteger(value) && value >= 0;

const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);

const dateOf = (drawer) => drawer.date.toISOString().slice(0, 10);

const withPeople = {
  openedBy: { select: { id: true, name: true } },
  closedBy: { select: { id: true, name: true } },
};

const paymentsBetween = (from, to) =>
  prisma.payment.findMany({
    where: { createdAt: { gte: dayStart(from), lt: dayEnd(to) } },
    orderBy: { createdAt: "desc" },
    include: {
      account: { select: { id: true, name: true } },
      order: { select: { code: true } },
    },
  });

const withdrawalsSince = (moment) =>
  prisma.cashWithdrawal.findMany({
    where: { createdAt: { gte: moment } },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, name: true } } },
  });

const withdrawalJson = (withdrawal) => ({
  id: withdrawal.id,
  amount: withdrawal.amount,
  note: withdrawal.note,
  createdAt: withdrawal.createdAt,
  by: withdrawal.user?.name ?? null,
});

// When a closed day stopped counting. Days closed before closedAt existed
// fall back to the end of their calendar day.
const closedMoment = (drawer) => drawer.closedAt ?? dayEnd(dateOf(drawer));

// Cash taken out while this day was open
const withdrawalsOf = (drawer, withdrawals) =>
  withdrawals.filter(
    (w) =>
      w.createdAt >= drawer.createdAt &&
      (!drawer.reconciled || w.createdAt <= closedMoment(drawer)),
  );

// The numbers for one shop day. Only the opening balance and the counted
// cash are stored; everything else is added up from payments and withdrawals.
function summarize(day, drawer, payments, withdrawals) {
  const cash = payments.filter((p) => p.method === "CASH");
  const cashIn = sum(cash.map((p) => p.amount));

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
  const takenOut = drawer ? withdrawalsOf(drawer, withdrawals) : [];
  const withdrawalTotal = sum(takenOut.map((w) => w.amount));
  const openingBalance = drawer?.openingBalance ?? 0;
  const expectedCash = openingBalance + cashIn - withdrawalTotal;
  const countedCash = drawer?.countedCash ?? null;

  return {
    date: day,
    opened: Boolean(drawer),
    openingBalance,
    openedAt: drawer?.createdAt ?? null,
    openedBy: drawer?.openedBy?.name ?? null,
    countedCash,
    reconciled: drawer?.reconciled ?? false,
    closedAt: drawer?.closedAt ?? null,
    closedBy: drawer?.closedBy?.name ?? null,
    cashIn,
    cashCount: cash.length,
    transfers,
    transferTotal,
    total: cashIn + transferTotal,
    withdrawals: takenOut.map(withdrawalJson),
    withdrawalTotal,
    expectedCash,
    difference: countedCash === null ? null : countedCash - expectedCash,
  };
}

const latestDrawer = () =>
  prisma.drawerDay.findFirst({ orderBy: { date: "desc" }, include: withPeople });

// What the next day will open with: the last count minus cash taken out since
async function carriedOver(lastClosed) {
  const since = await withdrawalsSince(closedMoment(lastClosed));

  return Math.max(0, (lastClosed.countedCash ?? 0) - sum(since.map((w) => w.amount)));
}

// Summary of any drawer day, loading its own payments and withdrawals
async function summaryOf(drawer) {
  const day = dateOf(drawer);
  const [payments, withdrawals] = await Promise.all([
    paymentsBetween(day, day),
    withdrawalsSince(drawer.createdAt),
  ]);

  return { summary: summarize(day, drawer, payments, withdrawals), payments };
}

// Cash that should be in the drawer right now
export async function cashInDrawer() {
  const latest = await latestDrawer();

  if (!latest) return 0;
  if (latest.reconciled) return carriedOver(latest);

  return (await summaryOf(latest)).summary.expectedCash;
}

// Everything the Drawer page needs: today's numbers and payments, plus what
// has to happen next (close a forgotten day, or open today).
async function todayJson() {
  const day = shopDay();
  const latest = await latestDrawer();
  const today = latest && dateOf(latest) === day ? latest : null;

  const [payments, withdrawals] = await Promise.all([
    paymentsBetween(day, day),
    today ? withdrawalsSince(today.createdAt) : [],
  ]);

  // An earlier day that was opened but never counted
  const forgotten = latest && !today && !latest.reconciled ? latest : null;

  return {
    ...summarize(day, today, payments, withdrawals),
    payments: payments.map((payment) => ({
      id: payment.id,
      createdAt: payment.createdAt,
      orderCode: payment.order.code,
      method: payment.method,
      accountName: payment.account?.name ?? null,
      amount: payment.amount,
    })),
    // True only before the first drawer day ever: the one time a number is typed
    firstDay: !latest,
    // What today would open with; null when it can't be opened yet
    nextOpening: latest && !today && latest.reconciled ? await carriedOver(latest) : null,
    pendingClose: forgotten ? (await summaryOf(forgotten)).summary : null,
  };
}

// GET /api/drawer/today  ->  today's numbers and payments
export async function getToday(req, res) {
  res.json(await todayJson());
}

// POST /api/drawer/open  ->  today's numbers
// The opening cash is carried over. { openingBalance } is only read on the
// very first drawer day, when there is nothing to carry over from.
export async function openDrawer(req, res) {
  const day = shopDay();
  const latest = await latestDrawer();
  let openingBalance;

  if (!latest) {
    openingBalance = req.body?.openingBalance;

    if (!isAmount(openingBalance)) {
      return res.status(400).json({
        error: "Count the cash in the drawer and enter it: a whole number of Birr, 0 or more.",
      });
    }
  } else if (dateOf(latest) === day) {
    return res.status(409).json({
      error: latest.reconciled
        ? "Today's drawer was already closed."
        : "Today's drawer is already open.",
    });
  } else if (!latest.reconciled) {
    return res.status(409).json({
      error: "The last drawer day was never closed. Count and close it first.",
    });
  } else {
    openingBalance = await carriedOver(latest);
  }

  await prisma.drawerDay.create({
    data: { date: new Date(day), openingBalance, openedById: req.user.id },
  });

  res.status(201).json(await todayJson());
}

// POST /api/drawer/close  { countedCash }  ->  today's numbers
// Closes whichever day is still open, which may be yesterday's.
export async function closeDrawer(req, res) {
  const { countedCash } = req.body ?? {};

  if (!isAmount(countedCash)) {
    return res.status(400).json({ error: "Counted cash must be a whole number of Birr, 0 or more." });
  }

  const latest = await latestDrawer();

  if (!latest || latest.reconciled) {
    return res.status(409).json({ error: "There is no open drawer day to close." });
  }

  await prisma.drawerDay.update({
    where: { id: latest.id },
    data: {
      countedCash,
      reconciled: true,
      closedAt: new Date(),
      closedById: req.user.id,
    },
  });

  res.json(await todayJson());
}

// POST /api/drawer/withdrawals  { amount, note? }  (admin)  ->  today's numbers
// The owner taking cash out of the drawer.
export async function takeCashOut(req, res) {
  const { amount, note } = req.body ?? {};

  if (!Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({ error: "Amount must be a whole number of Birr above 0." });
  }

  const available = await cashInDrawer();

  if (amount > available) {
    return res.status(400).json({
      error: `There is only ${available} Birr in the drawer.`,
    });
  }

  await prisma.cashWithdrawal.create({
    data: {
      amount,
      note: typeof note === "string" && note.trim() ? note.trim() : null,
      userId: req.user.id,
    },
  });

  res.status(201).json(await todayJson());
}

// GET /api/drawer/withdrawals?from=&to=  (admin)  ->  [withdrawal], newest first
export async function listWithdrawals(req, res) {
  const to = isDay(req.query.to) ? req.query.to : shopDay();
  const from = isDay(req.query.from) ? req.query.from : addDays(to, -29);

  const withdrawals = await prisma.cashWithdrawal.findMany({
    where: { createdAt: { gte: dayStart(from), lt: dayEnd(to) } },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, name: true } } },
  });

  res.json(withdrawals.map(withdrawalJson));
}

// GET /api/drawer?from=&to=  (admin)  ->  [day], newest first
// One row per shop day in the range. Defaults to the last 7 days.
export async function listDays(req, res) {
  const to = isDay(req.query.to) ? req.query.to : shopDay();
  const from = isDay(req.query.from) ? req.query.from : addDays(to, -6);

  if (from > to || addDays(from, 366) < to) {
    return res.status(400).json({ error: "Choose a date range of up to one year." });
  }

  const [drawers, payments, withdrawals] = await Promise.all([
    prisma.drawerDay.findMany({
      where: { date: { gte: new Date(from), lte: new Date(to) } },
      include: withPeople,
    }),
    paymentsBetween(from, to),
    withdrawalsSince(dayStart(from)),
  ]);

  const days = [];

  for (let day = to; day >= from; day = addDays(day, -1)) {
    days.push(
      summarize(
        day,
        drawers.find((d) => dateOf(d) === day),
        payments.filter((p) => shopDay(p.createdAt) === day),
        withdrawals,
      ),
    );
  }

  res.json(days);
}
