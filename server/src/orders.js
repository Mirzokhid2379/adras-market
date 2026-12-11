import { db, tx } from "./db.js";
import { calcTotals, isState, SLOTS } from "./pricing.js";
import { notifyOrder } from "./telegram.js";

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const code = (id) => "AM-" + String(id).padStart(5, "0");
const iso = (s) => s.replace(" ", "T") + "Z";
const fail = (res, error, status = 400) => res.status(status).json({ error });

const getProduct = db.prepare("SELECT * FROM products WHERE id = ? AND active = 1");
const insOrder = db.prepare(`INSERT INTO orders
  (user_id, customer_name, phone, street, apt, city, state, zip, location_text, location_url, slot, comment, subtotal, delivery_fee, service_fee, total)
  VALUES (@user_id,@customer_name,@phone,@street,@apt,@city,@state,@zip,@location_text,@location_url,@slot,@comment,@subtotal,@delivery_fee,@service_fee,@total)`);
const insItem = db.prepare(
  "INSERT INTO order_items (order_id, product_id, name_uz, name_en, name_ru, emoji, bg, price, qty) VALUES (?,?,?,?,?,?,?,?,?)"
);
const orderById = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?");
const itemsOf = db.prepare("SELECT product_id, name_uz, name_en, name_ru, emoji, bg, price, qty FROM order_items WHERE order_id = ? ORDER BY id");
const ordersOf = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100");

function shape(o) {
  return {
    id: o.id,
    code: code(o.id),
    status: o.status,
    createdAt: iso(o.created_at),
    customerName: o.customer_name,
    phone: o.phone,
    street: o.street,
    apt: o.apt,
    city: o.city,
    state: o.state,
    zip: o.zip,
    locationText: o.location_text,
    locationUrl: o.location_url,
    slot: o.slot,
    comment: o.comment,
    subtotal: o.subtotal,
    deliveryFee: o.delivery_fee,
    serviceFee: o.service_fee,
    total: o.total,
    items: itemsOf.all(o.id).map((i) => ({
      productId: i.product_id,
      name: { uz: i.name_uz, en: i.name_en, ru: i.name_ru },
      emoji: i.emoji,
      bg: i.bg,
      price: i.price,
      qty: i.qty,
    })),
  };
}

function mapsUrl(text, coords) {
  if (coords) return `https://www.google.com/maps?q=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}`;
  if (/^https?:\/\//i.test(text)) {
    try {
      const u = new URL(text);
      if (u.protocol === "http:" || u.protocol === "https:") return u.toString().slice(0, 500);
    } catch {}
    return "";
  }
  const m = text.match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  return m ? `https://www.google.com/maps?q=${m[1]},${m[2]}` : "";
}

export async function createOrder(req, res) {
  const b = req.body ?? {};

  // Mahsulotlar: narx bazadan olinadi, mijoz yuborgan narx hisobga olinmaydi
  if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > 50) return fail(res, "empty_cart");
  const merged = new Map();
  for (const it of b.items) {
    const id = Number(it?.id), qty = Number(it?.qty);
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > 99) return fail(res, "bad_qty");
    merged.set(id, Math.min(99, (merged.get(id) || 0) + qty));
  }
  const lines = [];
  for (const [id, qty] of merged) {
    const p = getProduct.get(id);
    if (!p) return fail(res, "product_unavailable");
    lines.push({ p, qty });
  }

  // Mijoz ma'lumotlari (AQSh formati)
  const name = str(b.customerName, 80);
  let digits = String(b.phone ?? "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  const street = str(b.street, 120);
  const apt = str(b.apt, 40);
  const city = str(b.city, 60);
  const state = str(b.state, 2).toUpperCase();
  const zip = str(b.zip, 10);
  const locationText = str(b.locationText, 300);
  const slot = str(b.slot, 30);

  if (name.length < 2) return fail(res, "invalid_name");
  if (!/^[2-9]\d{9}$/.test(digits)) return fail(res, "invalid_phone");
  if (street.length < 5) return fail(res, "invalid_street");
  if (city.length < 2) return fail(res, "invalid_city");
  if (!isState(state)) return fail(res, "invalid_state");
  if (!/^\d{5}(-\d{4})?$/.test(zip)) return fail(res, "invalid_zip");
  if (!locationText) return fail(res, "location_required");
  if (!SLOTS.includes(slot)) return fail(res, "invalid_slot");

  let coords = null;
  const la = Number(b.lat), lo = Number(b.lng);
  if (b.lat != null && b.lng != null && Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180)
    coords = { lat: la, lng: lo };

  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const t = calcTotals(subtotal, state);

  const id = tx(() => {
    const info = insOrder.run({
      user_id: req.user.id,
      customer_name: name,
      phone: `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`,
      street,
      apt,
      city,
      state,
      zip,
      location_text: locationText,
      location_url: mapsUrl(locationText, coords),
      slot,
      comment: str(b.comment, 300),
      subtotal: t.subtotal,
      delivery_fee: t.deliveryFee,
      service_fee: t.serviceFee,
      total: t.total,
    });
    const oid = info.lastInsertRowid;
    for (const l of lines) insItem.run(oid, l.p.id, l.p.name_uz, l.p.name_en, l.p.name_ru, l.p.emoji, l.p.bg, l.p.price, l.qty);
    return Number(oid);
  });

  const order = shape(orderById.get(id, req.user.id));
  // Telegramga xabar. Xato bo'lsa ham buyurtma saqlangan bo'ladi.
  const notified = await notifyOrder(order, coords);
  res.status(201).json({ order, notified });
}

export function listOrders(req, res) {
  res.json({ orders: ordersOf.all(req.user.id).map(shape) });
}

export function getOrder(req, res) {
  const id = Number(req.params.id);
  const row = Number.isInteger(id) ? orderById.get(id, req.user.id) : null;
  if (!row) return fail(res, "order_not_found", 404);
  res.json({ order: shape(row) });
}
