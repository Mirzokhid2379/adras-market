import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useI18n } from "../i18n";
import { LangSwitch } from "./LangSwitch";

export function Layout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const link = ({ isActive }: { isActive: boolean }) => (isActive ? "active" : undefined);

  return (
    <>
      <header className="top">
        <div className="top-in">
          <Link to="/" className="logo"><span className="logo-mark" aria-hidden="true" />ADRAS</Link>
          <button className="burger" aria-label={t("nav.menu")} aria-expanded={open} aria-controls="mainnav" onClick={() => setOpen((v) => !v)}>
            <span /><span /><span />
          </button>
          <nav id="mainnav" className={"nav" + (open ? " open" : "")} aria-label={t("nav.main")}>
            <NavLink to="/" end className={link}>{t("nav.home")}</NavLink>
            <NavLink to="/shop" className={link}>{t("nav.shop")}</NavLink>
            <NavLink to="/info" className={link}>{t("nav.delivery")}</NavLink>
            {user && <NavLink to="/orders" className={link}>{t("nav.orders")}</NavLink>}
          </nav>
          <div className="top-right">
            <LangSwitch />
            <NavLink to="/cart" className="cartbtn" aria-label={t("nav.cartAria", { n: count })}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h3l2.4 11h10.2L21 7H7" /><circle cx="9.5" cy="19.5" r="1.4" /><circle cx="17.5" cy="19.5" r="1.4" /></svg>
              <span className="cart-label">{t("nav.cart")}</span><b>{count}</b>
            </NavLink>
            {user ? (
              <div className="me">
                <span className="me-name" title={user.login}>{user.name}</span>
                <button className="btn alt small" onClick={async () => { await logout(); nav("/"); }}>{t("nav.logout")}</button>
              </div>
            ) : (
              <Link to="/login" className="btn small">{t("nav.login")}</Link>
            )}
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="foot">
        <div className="container foot-in">
          <b>ADRAS Market</b>
          <span>{t("foot.note")}</span>
          <nav aria-label={t("nav.footer")}><Link to="/shop">{t("nav.shop")}</Link><Link to="/info">{t("nav.delivery")}</Link><Link to="/orders">{t("nav.orders")}</Link></nav>
        </div>
      </footer>
    </>
  );
}
