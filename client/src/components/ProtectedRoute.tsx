import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n";

// Kirmagan foydalanuvchi login sahifasiga yuboriladi, kirgach shu sahifaga qaytadi.
export function ProtectedRoute() {
  const { user, ready } = useAuth();
  const { t } = useI18n();
  const loc = useLocation();
  if (!ready) return <div className="container page"><p className="muted">{t("auth.checking")}</p></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <Outlet />;
}
