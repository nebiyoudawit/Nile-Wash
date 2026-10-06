import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const MIN_PASSWORD = 8;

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

// POST /api/auth/password  { currentPassword, newPassword }  (needs a token)  ->  204
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body ?? {};

  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return res.status(400).json({ error: "Current and new password are required." });
  }

  // bcrypt only reads the first 72 bytes, so longer passwords would be cut silently
  if (newPassword.length < MIN_PASSWORD || newPassword.length > 72) {
    return res
      .status(400)
      .json({ error: `The new password must be ${MIN_PASSWORD} to 72 characters long.` });
  }

  if (newPassword === currentPassword) {
    return res.status(400).json({ error: "The new password must be different from the current one." });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });

  const passwordOk = user && (await bcrypt.compare(currentPassword, user.passwordHash));
  if (!passwordOk) {
    return res.status(400).json({ error: "The current password is wrong." });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });

  res.status(204).end();
}

// GET /api/auth/me  (needs a token)  ->  { user }
export function me(req, res) {
  const { id, username, name, role } = req.user;
  res.json({ user: { id, username, name, role } });
}
