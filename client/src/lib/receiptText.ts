import type { I18n } from "../i18n";
import type { Order } from "../types";
import { money } from "./format";

export const addressLine = (o: Order) => `${o.street}${o.apt ? ", " + o.apt : ""}, ${o.city}, ${o.state} ${o.zip}`;

// Chekni oddiy matn ko'rinishida nusxalash uchun
export function receiptText(o: Order, i: I18n, pct: number) {
  const { t } = i;
  const lines = [
    t("order.brandLine", { code: o.code }),
    i.date(o.createdAt),
    "",
    `${t("order.customer")}: ${o.customerName}`,
    `${t("order.phone")}: ${o.phone}`,
    `${t("order.address")}: ${addressLine(o)}`,
    `${t("order.location")}: ${o.locationUrl || o.locationText}`,
    `${t("order.time")}: ${i.slot(o.slot)}`,
  ];
  if (o.comment) lines.push(`${t("order.notes")}: ${o.comment}`);
  lines.push("");
  o.items.forEach((it) => lines.push(`- ${i.name(it.name)} x ${it.qty} = ${money(it.price * it.qty)}`));
  lines.push(
    "",
    `${t("tot.items")}: ${money(o.subtotal)}`,
    `${t("tot.delivery")}: ${o.deliveryFee ? money(o.deliveryFee) : t("tot.free")}`,
    `${t("tot.service", { pct })}: ${money(o.serviceFee)}`,
    `${t("tot.total")}: ${money(o.total)}`
  );
  return lines.join("\n");
}
