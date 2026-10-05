// Answers any /api URL that no route matched.
export function notFound(req, res) {
  res.status(404).json({ error: "Not found." });
}

// Catches every error thrown inside a route. Express 5 sends errors from
// async handlers here by itself. It must keep all four parameters.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Prisma: a unique column (like an item name) already has this value
  if (err.code === "P2002") {
    // Which column clashed. Where Prisma puts it depends on the database driver.
    const constraint = err.meta?.driverAdapterError?.cause?.constraint;
    const target = err.meta?.target ?? constraint?.fields ?? constraint?.index ?? "";
    const field = String(target).includes("phone") ? "phone number" : "name";

    return res.status(409).json({ error: `That ${field} is already used.` });
  }

  // Prisma: the row to update doesn't exist
  if (err.code === "P2025") {
    return res.status(404).json({ error: "Not found." });
  }

  // The request body wasn't valid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The request body is not valid JSON." });
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
}
