import { Link } from "react-router-dom";
import { useI18n } from "../i18n";

export function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container page">
      <div className="empty">
        <span className="big-em" aria-hidden="true">🧭</span>
        <h1 className="h1 sm">{t("nf.title")}</h1>
        <p>{t("nf.text")}</p>
        <Link className="btn" to="/">{t("nf.home")}</Link>
      </div>
    </div>
  );
}
