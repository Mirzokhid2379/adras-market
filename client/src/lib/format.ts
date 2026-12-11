import type { Config } from "../types";

// Barcha summalar sentda. Dollar ko'rinishi barcha tillarda bir xil: $1,234.50
const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (cents: number) => USD.format(cents / 100);

// AQSh telefon raqami: (212) 555-0123
export function maskPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 10);
  if (d.length === 0) return "";
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
export const isUsPhone = (value: string) => /^[2-9]\d{9}$/.test(value.replace(/\D/g, ""));
export const isZip = (v: string) => /^\d{5}(-\d{4})?$/.test(v.trim());

// Serverdagi qoida bilan bir xil. Yakuniy summani baribir server hisoblaydi.
export function calcTotals(subtotal: number, stateCode: string, cfg: Config) {
  const baseFee = cfg.states.find((s) => s.code === stateCode)?.fee ?? 0;
  const deliveryFee = subtotal >= cfg.freeFrom ? 0 : baseFee;
  const serviceFee = Math.round(subtotal * cfg.serviceRate);
  return { subtotal, baseFee, deliveryFee, serviceFee, total: subtotal + deliveryFee + serviceFee };
}
