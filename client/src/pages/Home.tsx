import { Link } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { useShopData } from "../context/ShopDataContext";
import { useI18n } from "../i18n";
import { money } from "../lib/format";


export function Home() {
  const { products, categories, config } = useShopData();
  const { t, cat } = useI18n();
  const featured = products.filter((p) => p.tag === "popular").concat(products.filter((p) => p.tag !== "popular")).slice(0, 4);
  const tape = [t("tape.free", { amount: money(config.freeFrom) }), t("tape.usa"), t("tape.nopay"), t("tape.loc")];

  return (
    <>
      <section className="hero">
        <svg className="pat" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="ikat" width="40" height="40" patternUnits="userSpaceOnUse">
              <g fill="#e4136f">
                <rect x="16" y="4" width="8" height="4" /><rect x="12" y="8" width="16" height="4" /><rect x="8" y="12" width="24" height="4" /><rect x="4" y="16" width="32" height="8" /><rect x="8" y="24" width="24" height="4" /><rect x="12" y="28" width="16" height="4" /><rect x="16" y="32" width="8" height="4" />
              </g>
              <rect x="16" y="16" width="8" height="8" fill="#ffb81c" />
              <g fill="#0e9f9f"><rect width="4" height="4" /><rect x="36" width="4" height="4" /><rect y="36" width="4" height="4" /><rect x="36" y="36" width="4" height="4" /></g>
            </pattern>
            <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stopColor="#15134a" /><stop offset=".62" stopColor="#15134a" stopOpacity=".92" /><stop offset="1" stopColor="#15134a" stopOpacity="0" /></linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#ikat)" />
          <rect width="100%" height="100%" fill="url(#fade)" />
        </svg>
        <div className="container hero-in">
          <h1>{t("hero.pre")}<em>{t("hero.em")}</em>{t("hero.post")}</h1>
          <p>{t("hero.text")}</p>
          <div className="hero-cta">
            <Link className="btn sun" to="/shop">{t("hero.cta")}</Link>
            <Link className="btn alt" to="/info">{t("hero.info")}</Link>
          </div>
        </div>
      </section>
      <div className="tape" aria-hidden="true">
        <div className="tape-run">{[...tape, ...tape].map((t, i) => <span key={i}>{t}</span>)}</div>
      </div>

      <section className="container section">
        <div className="sec-head"><h2>{t("home.popular")}</h2><Link to="/shop" className="more">{t("home.all")} &rarr;</Link></div>
        <div className="grid">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="container section">
        <div className="sec-head"><h2>{t("home.cats")}</h2></div>
        <div className="cats">
          {categories.map((c, i) => (
            <Link key={c} to={`/shop?cat=${encodeURIComponent(c)}`} className={`cat-tile t${i % 4}`}>
              <span className="em" aria-hidden="true">{products.find((p) => p.cat === c)?.emoji}</span>
              <b>{cat(c)}</b>
              <small>{t("home.count", { n: products.filter((p) => p.cat === c).length })}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="sec-head"><h2>{t("home.how")}</h2></div>
        <ol className="steps">
          {(["1", "2", "3"] as const).map((n) => (
            <li key={n}><span className="num">0{n}</span><h3>{t(`step.${n}.t`)}</h3><p>{t(`step.${n}.d`)}</p></li>
          ))}
        </ol>
      </section>
    </>
  );
}
