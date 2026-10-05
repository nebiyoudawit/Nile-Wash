// Reads the :id part of the URL as a whole number.
// Answers 400 and returns null when it isn't one.
export function readId(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "The id in the URL must be a whole number." });
    return null;
  }

  return id;
}

// Multipliers are stored as Decimal(4,2): more than 0 and less than 100.
export const isMultiplier = (value) =>
  typeof value === "number" && Number.isFinite(value) && value > 0 && value < 100;
