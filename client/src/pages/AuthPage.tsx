import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const { user, ready, login, register } = useAuth();
  const { t, et } = useI18n();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from || "/";
  const [name, setName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  if (ready && user && !busy) return <Navigate to={from} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isLogin) await login(loginName.trim(), password);
      else await register(loginName.trim(), name.trim(), password);
      nav(from, { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  return (
    <div className="container page narrow auth">
      <div className="panel">
        <h1 className="h1 sm">{isLogin ? t("auth.loginTitle") : t("auth.registerTitle")}</h1>
        {from === "/checkout" && <p className="muted">{t("auth.needLogin")}</p>}
        <form className="fs" onSubmit={submit}>
          {!isLogin && (
            <div className="f">
              <label htmlFor="name">{t("auth.name")}</label>
              <input id="name" value={name} autoComplete="name" required minLength={2} maxLength={60} onChange={(e) => setName(e.target.value)} />
            </div>
          )}
          <div className="f">
            <label htmlFor="login">{t("auth.username")}</label>
            <input id="login" value={loginName} autoComplete="username" autoCapitalize="none" required placeholder={t("auth.usernamePh")} onChange={(e) => setLoginName(e.target.value)} />
            {!isLogin && <div className="hint">{t("auth.usernameHint")}</div>}
          </div>
          <div className="f">
            <label htmlFor="password">{t("auth.password")}</label>
            <input id="password" type={show ? "text" : "password"} value={password} autoComplete={isLogin ? "current-password" : "new-password"} required minLength={isLogin ? undefined : 6} onChange={(e) => setPassword(e.target.value)} />
            <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> {t("auth.show")}</label>
            {!isLogin && <div className="hint">{t("auth.pwHint")}</div>}
          </div>
          {error !== null && <p className="alert" role="alert">{et(error)}</p>}
          <button className="btn wide big" type="submit" disabled={busy}>{busy ? t("auth.wait") : isLogin ? t("auth.loginTitle") : t("auth.registerTitle")}</button>
        </form>
        <p className="switch">
          {isLogin ? <>{t("auth.noAccount")} <Link to="/register" state={{ from }}>{t("auth.registerTitle")}</Link></> : <>{t("auth.hasAccount")} <Link to="/login" state={{ from }}>{t("auth.loginTitle")}</Link></>}
        </p>
      </div>
    </div>
  );
}
