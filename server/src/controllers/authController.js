import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

// POST /api/auth/login  { username, password }  ->  { token, user }
export async function login(req, res) {
  const { username, password } = req.body ?? {};

  if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  // "dolly", "Dolly" and "DOLLY" all find the same person.
  const user = await prisma.user.findFirst({
    where: { username: { equals: username.trim(), mode: "insensitive" } },
  });

  // Same message whether the username or the password is wrong,
  // so nobody can use the login form to discover valid usernames.
  const passwordOk = user && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordOk) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  // What the frontend gets to know about the user. Never send passwordHash.
  const publicUser = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role.toLowerCase(), // the frontend uses "admin" / "employee"
  };

  const token = jwt.sign(publicUser, process.env.JWT_SECRET, { expiresIn: "12h" });

  res.json({ token, user: publicUser });
}

// GET /api/auth/me  (needs a token)  ->  { user }
export function me(req, res) {
  const { id, username, name, role } = req.user;
  res.json({ user: { id, username, name, role } });
}
