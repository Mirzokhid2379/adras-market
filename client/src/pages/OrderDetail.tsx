import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Receipt } from "../components/Receipt";
import { useShopData } from "../context/ShopDataContext";
import { useI18n } from "../i18n";
import { api } from "../lib/api";
import { receiptText } from "../lib/receiptText";
import type { Order } from "../types";

export function OrderDetail() {
  const { id = "" } = useParams();
  const placed = Boolean((useLocation().state as { placed?: boolean } | null)?.placed);
  const { config } = useShopData();
  const i18n = useI18n();
  const { t, et } = i18n;
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [msg, setMsg] = useState<"" | "ok" | "fail">("");

  useEffect(() => {
    setOrder(null);
    setError(null);
    api.order(id).then(setOrder).catch(setError);
  }, [id]);

  async function copy() {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(receiptText(order, i18n, Math.round(config.serviceRate * 100)));
      setMsg("ok");
    } catch {
      setMsg("fail");
    }
  }

  if (error !== null)
    return (
      <div className="container page"><div className="empty"><b>{et(error)}</b><Link className="btn" to="/orders">{t("nav.orders")}</Link></div></div>
    );
  if (!order) return <div className="container page"><p className="muted">{t("orders.loading")}</p></div>;

  return (
    <div className="container page narrow">
      <div className="rc-head">
        <h1 className="h1">{placed ? t("order.placed") : t("order.title", { code: order.code })}</h1>
        {placed && <p className="muted">{t("order.placedText")}</p>}
      </div>
      <Receipt o={order} rate={config.serviceRate} />
      <div className="rc-act">
        <button className="btn sun" onClick={copy}>{t("order.copy")}</button>
        <Link className="btn alt" to="/orders">{t("nav.orders")}</Link>
        <Link className="btn" to="/shop">{t("order.again")}</Link>
      </div>
      <p className="rc-msg" aria-live="polite">{msg === "ok" ? t("order.copied") : msg === "fail" ? t("order.copyFail") : ""}</p>
    </div>
  );
}
