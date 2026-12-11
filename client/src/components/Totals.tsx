import { useI18n } from "../i18n";
import { money } from "../lib/format";

export function Totals({ subtotal, deliveryFee, serviceFee, total, rate }: { subtotal: number; deliveryFee: number; serviceFee: number; total: number; rate: number }) {
  const { t } = useI18n();
  return (
    <div className="tot">
      <div><span>{t("tot.items")}</span><span>{money(subtotal)}</span></div>
      <div><span>{t("tot.delivery")}</span><span className={deliveryFee ? "" : "free"}>{deliveryFee ? money(deliveryFee) : t("tot.free")}</span></div>
      <div><span>{t("tot.service", { pct: Math.round(rate * 100) })}</span><span>{money(serviceFee)}</span></div>
      <div className="grand"><span>{t("tot.total")}</span><span>{money(total)}</span></div>
    </div>
  );
}
