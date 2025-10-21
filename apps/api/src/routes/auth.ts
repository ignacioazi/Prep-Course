import { Router } from "express";
import { v4 as uuid } from "uuid";
import bcrypt from "bcryptjs";
import { Db } from "../db";
import { signJwt } from "../utils/jwt";
import { User } from "../types";

const router = Router();

router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    role?: string;
  };
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "Missing fields" });
  }
  if (!["seller", "carrier"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }
  const existing = Db.getUserByEmail(email);
  if (existing) return res.status(409).json({ error: "Email already registered" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: uuid(),
    name,
    email,
    passwordHash,
    role: role as any,
    createdAt: new Date().toISOString(),
  };
  Db.createUser(user);
  const token = signJwt({ userId: user.id, role: user.role });
  return res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) return res.status(400).json({ error: "Missing email or password" });
  const user = Db.getUserByEmail(email);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = signJwt({ userId: user.id, role: user.role });
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

export default router;
