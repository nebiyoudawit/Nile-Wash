// Fills the database with the starting data the app needs.
// Run with: npx prisma db seed
// Safe to run more than once: it only adds rows that are missing. Prices,
// account numbers and passwords changed in the app are never overwritten.
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

// Same prices as the Pricing page today (whole Birr).
const items = [
  { name: "Shirt", price: 35 },
  { name: "Trouser", price: 45 },
  { name: "Suit", price: 120 },
  { name: "Dress", price: 80 },
  { name: "Jacket", price: 90 },
  { name: "Blanket", price: 150 },
  { name: "Bed Sheet", price: 100 },
  { name: "Curtain", price: 130 },
  { name: "Towel", price: 30 },
  { name: "Sweater", price: 55 },
];

const services = [
  { name: "Wash & Fold", multiplier: 1.0 },
  { name: "Dry Clean", multiplier: 1.5 },
  { name: "Iron Only", multiplier: 0.6 },
  { name: "Wash & Iron", multiplier: 1.2 },
];

// From the Drawer page. Replace the numbers with the shop's real ones.
const accounts = [
  { name: "Telebirr", type: "PHONE", number: "+251 911 234 567", holderName: "Nile Wash" },
  { name: "CBE Birr", type: "ACCOUNT", number: "1000 4567 8901 2345", holderName: "Nile Wash PLC" },
  { name: "Zemen Bank", type: "ACCOUNT", number: "0123 4567 8901", holderName: "Nile Wash PLC" },
  { name: "Dashen Bank", type: "ACCOUNT", number: "0112 2334 4556", holderName: "Nile Wash PLC" },
  { name: "Abyssinia", type: "ACCOUNT", number: "1234 5678 9012", holderName: "Nile Wash PLC" },
];

// The two logins. Same usernames and password as the current fake login.
// Change the password after the first real login (user menu > Change password).
const users = [
  { name: "Owner", username: "Dagim", password: "123456", role: "ADMIN" },
  { name: "Front Desk", username: "Dolly", password: "123456", role: "EMPLOYEE" },
];

async function main() {
  for (const item of items) {
    await prisma.item.upsert({
      where: { name: item.name },
      update: {},
      create: item,
    });
  }

  for (const service of services) {
    await prisma.service.upsert({
      where: { name: service.name },
      update: {},
      create: service,
    });
  }

  for (const account of accounts) {
    await prisma.paymentAccount.upsert({
      where: { name: account.name },
      update: {},
      create: account,
    });
  }

  for (const { password, ...user } of users) {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.upsert({
      where: { username: user.username },
      update: {},
      create: { ...user, passwordHash },
    });
  }

  await prisma.setting.upsert({
    where: { key: "expressMultiplier" },
    update: {},
    create: { key: "expressMultiplier", value: "1.5" },
  });

  console.log("Seed finished.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
