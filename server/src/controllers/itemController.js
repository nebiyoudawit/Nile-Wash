import { prisma } from "../lib/prisma.js";
import { readId } from "../lib/params.js";

const isName = (value) => typeof value === "string" && value.trim() !== "";

// Whole Birr, more than zero
const isPrice = (value) => Number.isInteger(value) && value > 0;

// GET /api/items  ->  [item]
// Active items only. An admin can add ?all=true to see inactive ones too.
export async function listItems(req, res) {
  const showAll = req.user.role === "admin" && req.query.all === "true";

  const items = await prisma.item.findMany({
    where: showAll ? {} : { active: true },
    orderBy: { name: "asc" },
  });

  res.json(items);
}

// POST /api/items  { name, price }  ->  item
export async function createItem(req, res) {
  const { name, price } = req.body ?? {};

  if (!isName(name)) {
    return res.status(400).json({ error: "Item name is required." });
  }
  if (!isPrice(price)) {
    return res.status(400).json({ error: "Price must be a whole number of Birr above 0." });
  }

  const item = await prisma.item.create({
    data: { name: name.trim(), price },
  });

  res.status(201).json(item);
}

// PATCH /api/items/:id  { name?, price?, active? }  ->  item
// There is no delete: old orders still point at the item, so "removing"
// one means sending { active: false }.
export async function updateItem(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const { name, price, active } = req.body ?? {};
  const data = {};

  if (name !== undefined) {
    if (!isName(name)) {
      return res.status(400).json({ error: "Item name can't be empty." });
    }
    data.name = name.trim();
  }

  if (price !== undefined) {
    if (!isPrice(price)) {
      return res.status(400).json({ error: "Price must be a whole number of Birr above 0." });
    }
    data.price = price;
  }

  if (active !== undefined) {
    if (typeof active !== "boolean") {
      return res.status(400).json({ error: "Active must be true or false." });
    }
    data.active = active;
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: "Send a name, price or active to change." });
  }

  const item = await prisma.item.update({ where: { id }, data });

  res.json(item);
}
