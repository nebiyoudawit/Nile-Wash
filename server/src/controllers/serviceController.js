import { prisma } from "../lib/prisma.js";
import { isMultiplier, readId } from "../lib/params.js";

// Prisma hands Decimal columns back as objects; the frontend wants a plain number.
const toJson = (service) => ({
  ...service,
  multiplier: Number(service.multiplier),
});

// GET /api/services  ->  [service]
export async function listServices(req, res) {
  const services = await prisma.service.findMany({ orderBy: { name: "asc" } });

  res.json(services.map(toJson));
}

// PATCH /api/services/:id  { name?, multiplier? }  ->  service
export async function updateService(req, res) {
  const id = readId(req, res);
  if (id === null) return;

  const { name, multiplier } = req.body ?? {};
  const data = {};

  if (name !== undefined) {
    if (typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "Service name can't be empty." });
    }
    data.name = name.trim();
  }

  if (multiplier !== undefined) {
    if (!isMultiplier(multiplier)) {
      return res.status(400).json({ error: "Multiplier must be a number above 0 and below 100." });
    }
    data.multiplier = multiplier;
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: "Send a name or multiplier to change." });
  }

  const service = await prisma.service.update({ where: { id }, data });

  res.json(toJson(service));
}
