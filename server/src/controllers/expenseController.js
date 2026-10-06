import { prisma } from "../lib/prisma.js";
import { readId } from "../lib/params.js";
import { isDay, shopDay } from "../lib/shopDay.js";
import { readRange } from "./reportController.js";

// What an expense can be filed under. TAX is here so the reports can show
// profit after tax; the frontend turns these into readable labels.
export const EXPENSE_CATEGORIES = [
  "RENT",
  "SALARY",
  "UTILITIES",
  "SUPPLIES",
  "MAINTENANCE",
  "TAX",
  "OTHER",
];

// Expense dates are plain calendar days, kept at midnight UTC
export const asDate = (day) => new Date(`${day}T00:00:00Z`);

export const expenseDates = (from, to) => ({ gte: asDate(from), lte: asDate(to) });

const toJson = (expense) => ({
  id: expense.id,
  date: expense.date.toISOString().slice(0, 10),
  category: expense.category,
  amount: expense.amount,
  note: expense.note,
  by: expense.user?.name ?? null,
});

// GET /api/expenses?from=&to=  (admin)  ->  [expense], newest day first
// Defaults to this calendar month so far, like the financial report.
export async function listExpenses(req, res) {
  const range = readRange(req.query);
  if (range.error) return res.status(400).json({ error: range.error });

  const expenses = await prisma.expense.findMany({
    where: { date: expenseDates(range.from, range.to) },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    include: { user: { select: { name: true } } },
  });

  res.json(expenses.map(toJson));
}

// POST /api/expenses  { category, amount, date?, note? }  (admin)  ->  expense
export async function createExpense(req, res) {
  const { amount, note } = req.body ?? {};
  const category = typeof req.body?.category === "string" ? req.body.category.toUpperCase() : "";
  const date = req.body?.date ?? shopDay();

  if (!EXPENSE_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Choose what the expense was for." });
  }

  if (!Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({ error: "Amount must be a whole number of Birr above 0." });
  }

  if (!isDay(date) || date > shopDay()) {
    return res.status(400).json({ error: "The expense date must be today or earlier." });
  }

  const expense = await prisma.expense.create({
    data: {
      date: asDate(date),
      category,
      amount,
      note: typeof note === "string" && note.trim() ? note.trim() : null,
      userId: req.user.id,
    },
    include: { user: { select: { name: true } } },
  });

  res.status(201).json(toJson(expense));
}

// DELETE /api/expenses/:id  (admin)  ->  204
// For fixing a mistake: an expense typed twice or with the wrong amount.
export async function deleteExpense(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  await prisma.expense.delete({ where: { id } });

  res.status(204).end();
}
