// Yangi buyurtma haqida Telegram botga xabar yuboradi.
// TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID (vergul bilan bir nechta) kerak.
// Xabar tili: NOTIFY_LANG = uz | en | ru (standart: uz).
const token = process.env.TELEGRAM_BOT_TOKEN;
const apiBase = process.env.TELEGRAM_API_BASE || "https://api.telegram.org"; // faqat test uchun
const chatIds = (process.env.TELEGRAM_CHAT_ID || "").split(",").map((s) => s.trim()).filter(Boolean);
const LANG = ["uz", "en", "ru"].includes(process.env.NOTIFY_LANG) ? process.env.NOTIFY_LANG : "uz";

const L = {
  uz: { title: "Yangi buyurtma", customer: "Mijoz", phone: "Telefon", address: "Manzil", location: "Lokatsiya", time: "Yetkazish vaqti", notes: "Izoh", items: "Mahsulotlar", subtotal: "Mahsulotlar", delivery: "Yetkazish", free: "bepul", service: "Xizmat haqi", total: "JAMI",
    slots: { asap: "Imkon qadar tez", today_eve: "Bugun 6-9 PM", tomorrow_am: "Ertaga 9 AM-1 PM", tomorrow_pm: "Ertaga 1-6 PM" } },
  en: { title: "New order", customer: "Customer", phone: "Phone", address: "Address", location: "Location", time: "Delivery time", notes: "Notes", items: "Items", subtotal: "Subtotal", delivery: "Delivery", free: "free", service: "Service fee", total: "TOTAL",
    slots: { asap: "As soon as possible", today_eve: "Today 6-9 PM", tomorrow_am: "Tomorrow 9 AM-1 PM", tomorrow_pm: "Tomorrow 1-6 PM" } },
  ru: { title: "Новый заказ", customer: "Клиент", phone: "Телефон", address: "Адрес", location: "Локация", time: "Время доставки", notes: "Комментарий", items: "Товары", subtotal: "Товары", delivery: "Доставка", free: "бесплатно", service: "Сервисный сбор", total: "ИТОГО",
    slots: { asap: "Как можно скорее", today_eve: "Сегодня 18:00-21:00", tomorrow_am: "Завтра 9:00-13:00", tomorrow_pm: "Завтра 13:00-18:00" } },
}[LANG];

const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const usd = (cents) => "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function telegramEnabled() {
  return Boolean(token && chatIds.length);
}

async function call(method, body) {
  const res = await fetch(`${apiBase}/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`${method} ${res.status}: ${await res.text()}`);
}

// o: orders.js dagi shape() natijasi
export function orderText(o) {
  const addr = `${o.street}${o.apt ? ", " + o.apt : ""}, ${o.city}, ${o.state} ${o.zip}`;
  const lines = [
    `<b>${esc(L.title)} ${esc(o.code)}</b>`,
    "",
    `<b>${L.customer}:</b> ${esc(o.customerName)}`,
    `<b>${L.phone}:</b> ${esc(o.phone)}`,
    `<b>${L.address}:</b> ${esc(addr)}`,
    `<b>${L.location}:</b> ${esc(o.locationUrl || o.locationText)}`,
    `<b>${L.time}:</b> ${esc(L.slots[o.slot] || o.slot)}`,
  ];
  if (o.comment) lines.push(`<b>${L.notes}:</b> ${esc(o.comment)}`);
  lines.push("", `<b>${L.items}:</b>`);
  for (const it of o.items) lines.push(`• ${esc(it.name[LANG])} x ${it.qty} = ${usd(it.price * it.qty)}`);
  lines.push(
    "",
    `${L.subtotal}: ${usd(o.subtotal)}`,
    `${L.delivery}: ${o.deliveryFee ? usd(o.deliveryFee) : L.free}`,
    `${L.service}: ${usd(o.serviceFee)}`,
    `<b>${L.total}: ${usd(o.total)}</b>`
  );
  return lines.join("\n");
}

// Xato bo'lsa buyurtmaga ta'sir qilmaydi, faqat logga yoziladi.
export async function notifyOrder(order, coords) {
  if (!telegramEnabled()) {
    console.log(`[telegram] sozlanmagan, ${order.code} xabari yuborilmadi`);
    return false;
  }
  let ok = false;
  for (const chat_id of chatIds) {
    try {
      await call("sendMessage", { chat_id, text: orderText(order), parse_mode: "HTML", disable_web_page_preview: true });
      if (coords) await call("sendLocation", { chat_id, latitude: coords.lat, longitude: coords.lng });
      ok = true;
    } catch (e) {
      console.error("[telegram] xato:", e.message);
    }
  }
  return ok;
}
