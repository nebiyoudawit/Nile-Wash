import jwt from "jsonwebtoken";

// Checks the "Authorization: Bearer <token>" header.
// If the token is valid, puts the user on req.user and lets the request through.
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Please log in." });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

// Use after requireAuth, e.g. router.get("/x", requireAuth, requireRole("admin"), handler)
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ error: "You don't have access to this." });
    }
    next();
  };
}
