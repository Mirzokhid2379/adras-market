import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { useShopData } from "../context/ShopDataContext";
import { useI18n } from "../i18n";

export function Shop() {
  const { products, categories } = useShopData();
  const { t, name, cat: catName, lang } = useI18n();
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "all";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "def";

  const set = (key: string, value: string, empty: string) => {
    const next = new URLSearchParams(params);
    if (value === empty) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const a = products.filter(
      (p) =>
        (cat === "all" || p.cat === cat) &&
        (!s || Object.values(p.name).some((n) => n.toLowerCase().includes(s)) || catName(p.cat).toLowerCase().includes(s))
    );
    if (sort === "asc") a.sort((x, y) => x.price - y.price);
    if (sort === "desc") a.sort((x, y) => y.price - x.price);
    if (sort === "az") a.sort((x, y) => name(x.name).localeCompare(name(y.name), lang));
    return a;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, cat, q, sort, lang]);

  return (
    <div className="container page">
      <h1 className="h1">{t("shop.title")}</h1>
      <div className="tools">
        <label className="search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input type="search" value={q} onChange={(e) => set("q", e.target.value, "")} placeholder={t("shop.search")} aria-label={t("shop.search")} />
        </label>
        <select className="sort" value={sort} onChange={(e) => set("sort", e.target.value, "def")} aria-label={t("shop.sortAria")}>
          <option value="def">{t("shop.sortDef")}</option>
          <option value="asc">{t("shop.sortAsc")}</option>
          <option value="desc">{t("shop.sortDesc")}</option>
          <option value="az">{t("shop.sortAz")}</option>
        </select>
      </div>
      <div className="chips" role="group" aria-label={t("shop.categories")}>
        <button type="button" className="chip" aria-pressed={cat === "all"} onClick={() => set("cat", "all", "all")}>{t("shop.all")}</button>
        {categories.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={c === cat} onClick={() => set("cat", c, "all")}>{catName(c)}</button>
        ))}
      </div>
      <p className="count" aria-live="polite">{t("shop.count", { n: list.length })}</p>
      {list.length ? (
        <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="empty"><b>{t("shop.noneTitle")}</b><span>{t("shop.noneText")}</span></div>
      )}
    </div>
  );
}
