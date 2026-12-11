import { Link, useNavigate } from "react-router-dom";
import { ProductArt, Stepper } from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { useShopData } from "../context/ShopDataContext";
import { useI18n } from "../i18n";
import { money } from "../lib/format";

export function Cart() {
  const { lines, count, subtotal, setQty } = useCart();
  const { config } = useShopData();
  const { t, name } = useI18n();
  const nav = useNavigate();

  if (!lines.length)
    return (
      <div className="container page">
        <h1 className="h1">{t("cart.title")}</h1>
        <div className="empty">
          <span className="big-em" aria-hidden="true">🛒</span>
          <p>{t("cart.empty")}</p>
          <Link className="btn" to="/shop">{t("cart.toShop")}</Link>
        </div>
      </div>
    );

  const left = Math.max(0, config.freeFrom - subtotal);
  const pct = Math.min(100, Math.round((subtotal / config.freeFrom) * 100));

  return (
    <div className="container page">
      <h1 className="h1">{t("cart.title")}</h1>
      <div className="two">
        <div className="stack">
          <div className="ship">
            {left ? t("cart.freeLeft", { amount: money(left) }) : t("cart.freeOk")}
            <div className="bar-bg"><div className="bar-fg" style={{ width: pct + "%" }} /></div>
          </div>
          {lines.map(({ product: p, qty }) => (
            <div className="it" key={p.id}>
              <ProductArt p={p} size="mini" />
              <div className="it-main">
                <div className="t">{name(p.name)}</div>
                <div className="pr">{t("cart.each", { price: money(p.price) })}</div>
                <div className="ln">
                  <Stepper p={p} compact />
                  <span className="sub">{money(p.price * qty)}</span>
                </div>
                <button className="rm" type="button" onClick={() => setQty(p.id, 0)}>{t("cart.remove")}</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="panel sum">
          <h2 className="h3">{t("cart.summary")}</h2>
          <div className="tot">
            <div><span>{t("cart.items", { n: count })}</span><span>{money(subtotal)}</span></div>
          </div>
          <p className="note">{t("cart.note")}</p>
          <button className="btn wide" onClick={() => nav("/checkout")}>{t("cart.checkout")}</button>
          <Link className="back-link" to="/shop">{t("cart.continue")}</Link>
        </aside>
      </div>
    </div>
  );
}
