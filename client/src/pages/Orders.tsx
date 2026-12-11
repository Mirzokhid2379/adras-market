import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n";
import { api } from "../lib/api";
import { money } from "../lib/format";
import type { Order } from "../types";

export function Orders() {
  const { t, date, et } = useI18n();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api.orders().then(setOrders).catch(setError);
  }, []);

  return (
    <div className="container page">
      <h1 className="h1">{t("orders.title")}</h1>
      {error !== null && <p className="alert" role="alert">{et(error)}</p>}
      {!orders && error === null && <p className="muted">{t("orders.loading")}</p>}
      {orders && !orders.length && (
        <div className="empty"><p>{t("orders.empty")}</p><Link className="btn" to="/shop">{t("orders.toShop")}</Link></div>
      )}
      {orders && orders.length > 0 && (
        <ul className="orders">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`} className="order-row">
                <div>
                  <b className="code">{o.code}</b>
                  <span className="badge">{t("status.new")}</span>
                  <div className="muted">{date(o.createdAt)} &middot; {t("orders.count", { n: o.items.reduce((s, i) => s + i.qty, 0) })} &middot; {o.city}, {o.state}</div>
                  <div className="emojis" aria-hidden="true">{o.items.slice(0, 6).map((i) => <span key={i.productId} style={{ background: i.bg }}>{i.emoji}</span>)}</div>
                </div>
                <b className="amount">{money(o.total)}</b>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
