import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useShopData } from "../context/ShopDataContext";
import { useI18n } from "../i18n";
import { money } from "../lib/format";

export function Info() {
  const { config } = useShopData();
  const { t } = useI18n();

  // Narx bo'yicha guruhlash: eng katta guruh "boshqa barcha shtatlar" deb ko'rsatiladi
  const rows = useMemo(() => {
    const by = new Map<number, string[]>();
    for (const s of config.states) by.set(s.fee, [...(by.get(s.fee) ?? []), s.name]);
    const groups = [...by.entries()].sort((a, b) => b[1].length - a[1].length);
    return groups.map(([fee, names], i) => ({ fee, label: i === 0 ? t("info.other") : names.join(", ") })).reverse();
  }, [config, t]);

  return (
    <div className="container page narrow">
      <h1 className="h1">{t("info.title")}</h1>
      <div className="panel prose">
        <p>{t("info.p1", { free: money(config.freeFrom), pct: Math.round(config.serviceRate * 100) })}</p>
        <table className="fees">
          <thead><tr><th>{t("info.state")}</th><th>{t("info.fee")}</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.fee}><td>{r.label}</td><td>{money(r.fee)}</td></tr>)}
          </tbody>
        </table>
        <h2 className="h3">{t("info.how")}</h2>
        <ol>
          <li>{t("info.how1")}</li>
          <li>{t("info.how2")}</li>
          <li>{t("info.how3")}</li>
          <li>{t("info.how4")}</li>
        </ol>
        <Link className="btn" to="/shop">{t("info.cta")}</Link>
      </div>
    </div>
  );
}
