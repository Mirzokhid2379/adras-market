import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCTS } from "./seed.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.env.DB_PATH || path.resolve(here, "../data/adras-usd.db");
fs.mkdirSync(path.dirname(file), { recursive: true });

export const db = new DatabaseSync(file);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

// Bir nechta yozuvni bitta tranzaksiyada bajaradi: xato bo'lsa hammasi bekor qilinadi.
export function tx(fn) {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Barcha narxlar sentda (USD)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name_uz TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  cat TEXT NOT NULL,
  price INTEGER NOT NULL,
  emoji TEXT NOT NULL DEFAULT '',
  bg TEXT NOT NULL DEFAULT '#ffe9a6',
  tag TEXT NOT NULL DEFAULT '',
  img TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  street TEXT NOT NULL,
  apt TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip TEXT NOT NULL,
  location_text TEXT NOT NULL,
  location_url TEXT NOT NULL DEFAULT '',
  slot TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  subtotal INTEGER NOT NULL,
  delivery_fee INTEGER NOT NULL,
  service_fee INTEGER NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL,
  name_uz TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '',
  bg TEXT NOT NULL DEFAULT '#ffe9a6',
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items(order_id);
`);

// Mahsulotlar bo'sh bo'lsa, namunaviy ro'yxat yoziladi. Bepul serverda disk
// o'chib ketsa ham do'kon bo'sh qolmaydi.
const count = db.prepare("SELECT COUNT(*) AS n FROM products").get().n;
if (count === 0) {
  const ins = db.prepare(
    "INSERT INTO products (id,name_uz,name_en,name_ru,cat,price,emoji,bg,tag,img) VALUES (@id,@name_uz,@name_en,@name_ru,@cat,@price,@emoji,@bg,@tag,@img)"
  );
  tx(() =>
    PRODUCTS.forEach((p) =>
      ins.run({ id: p.id, name_uz: p.name.uz, name_en: p.name.en, name_ru: p.name.ru, cat: p.cat, price: p.price, emoji: p.emoji, bg: p.bg, tag: p.tag || "", img: p.img || "" })
    )
  );
}
