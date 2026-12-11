import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";
import { loadUser, requireAuth, register, login, clearSession, publicUser } from "./auth.js";
import { createOrder, listOrders, getOrder } from "./orders.js";
import { CURRENCY, FREE_FROM, SERVICE_RATE, STATES, SLOTS } from "./pricing.js";
import { telegramEnabled } from "./telegram.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../../client/dist");
const app = express();

// Proxy zanjiri uzunligi: faqat Render = 1; Netlify -> Render = 2 (TRUST_PROXY=2).
// Aks holda rate-limit hamma foydalanuvchini bitta IP deb hisoblaydi.
const trustProxy = Number.parseInt(process.env.TRUST_PROXY ?? "1", 10);
app.set("trust proxy", Number.isInteger(trustProxy) && trustProxy >= 0 ? trustProxy : 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "https://fonts.gstatic.com"],
        "img-src": ["'self'", "data:", "https:"],
        "connect-src": ["'self'"],
        "script-src": ["'self'"],
        "frame-ancestors": ["'none'"],
      },
    },
  })
);
app.use(express.json({ limit: "50kb" }));
app.use(cookieParser());
app.use(loadUser);

// ---- API ----
const api = express.Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "too_many_requests" } });

api.get("/health", (_req, res) => res.json({ ok: true, telegram: telegramEnabled() }));
api.get("/config", (_req, res) =>
  res.json({ currency: CURRENCY, freeFrom: FREE_FROM, serviceRate: SERVICE_RATE, states: STATES, slots: SLOTS })
);

api.post("/auth/register", authLimiter, register);
api.post("/auth/login", authLimiter, login);
api.post("/auth/logout", (_req, res) => { clearSession(res); res.json({ ok: true }); });
api.get("/auth/me", (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));

api.get("/products", (req, res) => {
  const rows = db.prepare("SELECT id,name_uz,name_en,name_ru,cat,price,emoji,bg,tag,img FROM products WHERE active = 1 ORDER BY id").all();
  res.json({
    products: rows.map((r) => ({
      id: r.id, name: { uz: r.name_uz, en: r.name_en, ru: r.name_ru }, cat: r.cat, price: r.price, emoji: r.emoji, bg: r.bg, tag: r.tag, img: r.img,
    })),
  });
});

api.post("/orders", requireAuth, createOrder);
api.get("/orders", requireAuth, listOrders);
api.get("/orders/:id", requireAuth, getOrder);

api.use((_req, res) => res.status(404).json({ error: "not_found" }));
app.use("/api", api);

// ---- Frontend (build qilingan bo'lsa) ----
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: "1h", index: false }));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
} else {
  app.get("/", (_req, res) => res.type("text").send("API ishlayapti. Frontend uchun: cd client && npm run dev"));
}

// Kutilmagan xatolar
app.use((err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "bad_json" });
  console.error(err);
  res.status(500).json({ error: "server_error" });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Adras Market: http://localhost:${port} (telegram: ${telegramEnabled() ? "yoqilgan" : "o'chiq"})`));
