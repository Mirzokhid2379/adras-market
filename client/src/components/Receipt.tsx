import { useI18n } from "../i18n";
import { money } from "../lib/format";
import { addressLine } from "../lib/receiptText";
import type { Order } from "../types";
import { Totals } from "./Totals";

export function Receipt({ o, rate }: { o: Order; rate: number }) {
  const { t, name, date, slot } = useI18n();
  const hasLink = /^https?:\/\//i.test(o.locationUrl);
  return (
    <div className="paper-wrap">
      <div className="paper">
        <div className="rc-top"><b>ADRAS MARKET</b><span>{o.code} &middot; {date(o.createdAt)}</span></div>
        <dl className="kv">
          <dt>{t("order.customer")}</dt><dd>{o.customerName}</dd>
          <dt>{t("order.phone")}</dt><dd>{o.phone}</dd>
          <dt>{t("order.address")}</dt><dd>{addressLine(o)}</dd>
          <dt>{t("order.location")}</dt>
          <dd>{hasLink ? <a href={o.locationUrl} target="_blank" rel="noopener noreferrer">{o.locationText}</a> : o.locationText}</dd>
          <dt>{t("order.time")}</dt><dd>{slot(o.slot)}</dd>
          {o.comment && (<><dt>{t("order.notes")}</dt><dd>{o.comment}</dd></>)}
        </dl>
        <table>
          <thead><tr><th>{t("order.product")}</th><th>{t("order.qty")}</th><th>{t("order.amount")}</th></tr></thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.productId}>
                <td>{name(i.name)}<br /><small className="muted">{money(i.price)}</small></td>
                <td>{i.qty}</td>
                <td>{money(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Totals subtotal={o.subtotal} deliveryFee={o.deliveryFee} serviceFee={o.serviceFee} total={o.total} rate={rate} />
      </div>
    </div>
  );
}
