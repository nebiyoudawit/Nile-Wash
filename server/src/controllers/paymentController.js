import { prisma } from "../lib/prisma.js";
import { dayEnd, dayStart, isDay } from "../lib/shopDay.js";

// GET /api/payments?from=&to=&method=&accountId=  (admin)  ->  [payment], newest first
// from and to are shop days like 2026-10-05, both included.
export async function listPayments(req, res) {
  const { from, to } = req.query;
  const method = typeof req.query.method === "string" ? req.query.method.toUpperCase() : "";
  const accountId = Number(req.query.accountId);

  const where = {};

  if (isDay(from) || isDay(to)) {
    where.createdAt = {
      ...(isDay(from) ? { gte: dayStart(from) } : {}),
      ...(isDay(to) ? { lt: dayEnd(to) } : {}),
    };
  }

  if (method === "CASH" || method === "TRANSFER") where.method = method;
  if (Number.isInteger(accountId) && accountId > 0) where.accountId = accountId;

  const payments = await prisma.payment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      account: { select: { id: true, name: true } },
      order: {
        select: { id: true, code: true, customer: { select: { id: true, name: true } } },
      },
    },
  });

  res.json(
    payments.map((payment) => ({
      id: payment.id,
      createdAt: payment.createdAt,
      method: payment.method,
      amount: payment.amount,
      note: payment.note,
      accountId: payment.accountId,
      accountName: payment.account?.name ?? null,
      orderId: payment.order.id,
      orderCode: payment.order.code,
      customerName: payment.order.customer.name,
    })),
  );
}
