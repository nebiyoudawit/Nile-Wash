import { prisma } from "../lib/prisma.js";

// GET /api/payment-accounts  ->  [account]
// The shop's own Telebirr and bank accounts that are in use.
export async function listPaymentAccounts(req, res) {
  const accounts = await prisma.paymentAccount.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  res.json(accounts);
}
