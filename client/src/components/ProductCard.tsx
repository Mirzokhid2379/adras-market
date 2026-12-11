import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useI18n } from "../i18n";
import { money } from "../lib/format";
import type { Product } from "../types";

export function ProductArt({ p, size = "card" }: { p: Product; size?: "card" | "mini" }) {
  const { name, tag } = useI18n();
  return (
    <div className={size === "card" ? "art" : "mini"} style={{ background: p.bg }}>
      {size === "card" && p.tag && <span className="tag">{tag(p.tag)}</span>}
      {p.img && <img src={p.img} alt={name(p.name)} loading="lazy" onError={(e) => e.currentTarget.remove()} />}
      <span className="em" aria-hidden="true">{p.emoji}</span>
    </div>
  );
}

export function Stepper({ p, compact = false }: { p: Product; compact?: boolean }) {
  const { qtyOf, setQty } = useCart();
  const { t, name } = useI18n();
  const n = qtyOf(p.id);
  return (
    <div className={"step" + (compact ? " compact" : "")}>
      <button type="button" aria-label={t("card.dec", { name: name(p.name) })} onClick={() => setQty(p.id, n - 1)}>&minus;</button>
      <output aria-live="polite">{compact ? n : t("card.qty", { n })}</output>
      <button type="button" aria-label={t("card.inc", { name: name(p.name) })} onClick={() => setQty(p.id, n + 1)}>+</button>
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { qtyOf, setQty } = useCart();
  const toast = useToast();
  const { t, name, cat } = useI18n();
  const n = qtyOf(p.id);
  return (
    <article className="card">
      <ProductArt p={p} />
      <div className="body">
        <span className="cat">{cat(p.cat)}</span>
        <h3>{name(p.name)}</h3>
        <div className="price">{money(p.price)}</div>
        <div className="ctl">
          {n ? (
            <Stepper p={p} />
          ) : (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setQty(p.id, 1);
                toast(t("card.added", { name: name(p.name) }));
              }}
            >
              {t("card.add")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
