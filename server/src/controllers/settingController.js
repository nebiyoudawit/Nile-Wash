import { prisma } from "../lib/prisma.js";
import { isMultiplier } from "../lib/params.js";

const EXPRESS_KEY = "expressMultiplier";

// GET /api/settings  ->  { expressMultiplier }
export async function getSettings(req, res) {
  const setting = await prisma.setting.findUnique({ where: { key: EXPRESS_KEY } });

  // 1 means "express costs the same" until someone sets a rate
  res.json({ expressMultiplier: setting ? Number(setting.value) : 1 });
}

// PUT /api/settings/express-multiplier  { value }  ->  { expressMultiplier }
export async function setExpressMultiplier(req, res) {
  const { value } = req.body ?? {};

  if (!isMultiplier(value)) {
    return res.status(400).json({ error: "Value must be a number above 0 and below 100." });
  }

  const setting = await prisma.setting.upsert({
    where: { key: EXPRESS_KEY },
    update: { value: String(value) },
    create: { key: EXPRESS_KEY, value: String(value) },
  });

  res.json({ expressMultiplier: Number(setting.value) });
}
