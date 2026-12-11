import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { db } from "./db.js";

const isProd = process.env.NODE_ENV === "production";
let secret = process.env.JWT_SECRET;
if (!secret) {
  if (isProd) throw new Error("JWT_SECRET o'rnatilmagan");
  secret = crypto.randomBytes(32).toString("hex");
  console.warn("[auth] JWT_SECRET yo'q: vaqtinchalik kalit ishlatilmoqda, server qayta ishga tushsa hamma qayta kiradi");
}

const COOKIE = "adras_token";
const WEEK = 7 * 24 * 60 * 60 * 1000;
// Login topilmasa ham bcrypt ishlashi uchun, vaqt farqidan login borligi sezilmasin
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

export const publicUser = (u) => ({ id: u.id, login: u.login, name: u.name });

export function setSession(res, user) {
  const token = jwt.sign({ sub: user.id }, secret, { expiresIn: "7d" });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: isProd, maxAge: WEEK, path: "/" });
}
export function clearSession(res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: "lax", secure: isProd, path: "/" });
}

const findById = db.prepare("SELECT id, login, name FROM users WHERE id = ?");
const findByLogin = db.prepare("SELECT * FROM users WHERE login = ?");
const insertUser = db.prepare("INSERT INTO users (login, name, password_hash) VALUES (?, ?, ?)");

export function loadUser(req, _res, next) {
  const token = req.cookies?.[COOKIE];
  if (token) {
    try {
      const { sub } = jwt.verify(token, secret);
      req.user = findById.get(sub) || null;
    } catch {
      req.user = null;
    }
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "auth_required" });
  next();
}

const LOGIN_RE = /^[a-z0-9_.]{3,24}$/i;

export async function register(req, res) {
  const { login, name, password } = req.body ?? {};
  if (typeof login !== "string" || !LOGIN_RE.test(login.trim()))
    return res.status(400).json({ error: "invalid_login" });
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60)
    return res.status(400).json({ error: "invalid_name" });
  if (typeof password !== "string" || password.length < 6 || Buffer.byteLength(password) > 72)
    return res.status(400).json({ error: "invalid_password" });
  if (findByLogin.get(login.trim())) return res.status(409).json({ error: "login_taken" });

  const hash = await bcrypt.hash(password, 10);
  const info = insertUser.run(login.trim(), name.trim(), hash);
  const user = findById.get(info.lastInsertRowid);
  setSession(res, user);
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { login: l, password } = req.body ?? {};
  if (typeof l !== "string" || typeof password !== "string")
    return res.status(400).json({ error: "bad_credentials" });
  const row = findByLogin.get(l.trim());
  const ok = await bcrypt.compare(password, row ? row.password_hash : DUMMY_HASH);
  if (!row || !ok) return res.status(401).json({ error: "bad_credentials" });
  setSession(res, row);
  res.json({ user: publicUser(row) });
}
