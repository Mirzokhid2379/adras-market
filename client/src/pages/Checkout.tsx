import { useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ProductArt } from "../components/ProductCard";
import { Totals } from "../components/Totals";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useShopData } from "../context/ShopDataContext";
import { useI18n, type I18n } from "../i18n";
import { ApiError, api } from "../lib/api";
import { calcTotals, isUsPhone, isZip, maskPhone, money } from "../lib/format";

type Field = "name" | "phone" | "street" | "city" | "state" | "zip" | "loc";
type Errors = Partial<Record<Field, boolean>>;
type LocMsg = "hint" | "busy" | "none" | "denied" | "check";

const LOC_KEY: Record<LocMsg, Parameters<I18n["t"]>[0]> = {
  hint: "co.locHint",
  busy: "co.locBusy",
  none: "co.locNone",
  denied: "co.locDenied",
  check: "co.locCheck",
};

export function Checkout() {
  const { user } = useAuth();
  const { lines, subtotal, clear } = useCart();
  const { config } = useShopData();
  const { t, name: pname, slot: slotLabel, et } = useI18n();
  const nav = useNavigate();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [apt, setApt] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [locText, setLocText] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locMsg, setLocMsg] = useState<LocMsg>("hint");
  const [locBusy, setLocBusy] = useState(false);
  const [slot, setSlot] = useState(config.slots[0]);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<unknown>(null);
  const [sending, setSending] = useState(false);

  const totals = useMemo(() => calcTotals(subtotal, state, config), [subtotal, state, config]);

  if (!lines.length) return <Navigate to="/cart" replace />;

  const clearErr = (f: Field) => setErrors((e) => ({ ...e, [f]: false }));

  function detect() {
    if (!navigator.geolocation) {
      setLocMsg("none");
      return;
    }
    setLocBusy(true);
    setLocMsg("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocBusy(false);
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocText("");
        clearErr("loc");
        setLocMsg("check");
      },
      () => {
        setLocBusy(false);
        setLocMsg("denied");
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const locationText = coords ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : locText.trim();
    const bad: Errors = {
      name: name.trim().length < 2,
      phone: !isUsPhone(phone),
      street: street.trim().length < 5,
      city: city.trim().length < 2,
      state: !state,
      zip: !isZip(zip),
      loc: !locationText,
    };
    setErrors(bad);
    if (Object.values(bad).some(Boolean)) {
      document.querySelector(".f.bad")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSending(true);
    setServerError(null);
    try {
      const order = await api.createOrder({
        items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
        customerName: name.trim(), phone, street: street.trim(), apt: apt.trim(), city: city.trim(), state, zip: zip.trim(),
        locationText, ...(coords ?? {}), slot, comment: comment.trim(),
      });
      nav(`/orders/${order.id}`, { replace: true, state: { placed: true } });
      clear();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) nav("/login", { state: { from: "/checkout" } });
      else setServerError(err);
      setSending(false);
    }
  }

  const locLink = coords ? `https://www.google.com/maps?q=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}` : "";
  const cls = (f: Field) => "f" + (errors[f] ? " bad" : "");

  return (
    <div className="container page">
      <Link className="back-link" to="/cart">&larr; {t("co.back")}</Link>
      <h1 className="h1">{t("co.title")}</h1>
      <form className="two checkout" onSubmit={submit} noValidate>
        <div className="stack">
          <div className="panel">
            <h2 className="h3">{t("co.s1")}</h2>
            <div className="fs">
              <div className={cls("name")}>
                <label htmlFor="name">{t("co.name")} <i>*</i></label>
                <input id="name" value={name} autoComplete="name" placeholder={t("co.namePh")} onChange={(e) => { setName(e.target.value); clearErr("name"); }} />
                <div className="err">{t("co.nameErr")}</div>
              </div>
              <div className={cls("phone")}>
                <label htmlFor="phone">{t("co.phone")} <i>*</i></label>
                <div className="phone">
                  <span>+1</span>
                  <input id="phone" value={phone} inputMode="tel" autoComplete="tel-national" placeholder="(212) 555-0123" maxLength={14} onChange={(e) => { setPhone(maskPhone(e.target.value)); clearErr("phone"); }} />
                </div>
                <div className="err">{t("co.phoneErr")}</div>
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 className="h3">{t("co.s2")}</h2>
            <div className="fs">
              <div className={cls("street")}>
                <label htmlFor="street">{t("co.street")} <i>*</i></label>
                <input id="street" value={street} autoComplete="address-line1" placeholder={t("co.streetPh")} onChange={(e) => { setStreet(e.target.value); clearErr("street"); }} />
                <div className="err">{t("co.streetErr")}</div>
              </div>
              <div className="f">
                <label htmlFor="apt">{t("co.apt")}</label>
                <input id="apt" value={apt} autoComplete="address-line2" placeholder="Apt 4B" onChange={(e) => setApt(e.target.value)} />
              </div>
              <div className="row3">
                <div className={cls("city")}>
                  <label htmlFor="city">{t("co.city")} <i>*</i></label>
                  <input id="city" value={city} autoComplete="address-level2" placeholder="New York" onChange={(e) => { setCity(e.target.value); clearErr("city"); }} />
                  <div className="err">{t("co.cityErr")}</div>
                </div>
                <div className={cls("state")}>
                  <label htmlFor="state">{t("co.state")} <i>*</i></label>
                  <select id="state" value={state} autoComplete="address-level1" onChange={(e) => { setState(e.target.value); clearErr("state"); }}>
                    <option value="">{t("co.statePh")}</option>
                    {config.states.map((s) => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}
                  </select>
                  <div className="err">{t("co.stateErr")}</div>
                </div>
                <div className={cls("zip")}>
                  <label htmlFor="zip">{t("co.zip")} <i>*</i></label>
                  <input id="zip" value={zip} inputMode="numeric" autoComplete="postal-code" placeholder="10001" maxLength={10} onChange={(e) => { setZip(e.target.value.replace(/[^\d-]/g, "")); clearErr("zip"); }} />
                  <div className="err">{t("co.zipErr")}</div>
                </div>
              </div>
              {state && (
                <div className="hint">
                  {totals.deliveryFee
                    ? t("co.feeHint", { fee: money(totals.baseFee), free: money(config.freeFrom) })
                    : t("co.feeFree", { free: money(config.freeFrom) })}
                </div>
              )}

              <div className={cls("loc")}>
                <label htmlFor="locText">{t("co.loc")} <i>*</i></label>
                <div className="locbox">
                  <div>
                    <button className="btn alt" type="button" onClick={detect} disabled={locBusy}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                      {t("co.locBtn")}
                    </button>
                  </div>
                  {coords && (
                    <div className="locok">
                      {t("co.locFound", { coords: `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` })}{" "}
                      <a href={locLink} target="_blank" rel="noopener noreferrer">{t("co.locOpen")}</a>
                    </div>
                  )}
                  <input id="locText" value={locText} placeholder={t("co.locPh")}
                    onChange={(e) => { setLocText(e.target.value); setCoords(null); clearErr("loc"); }} />
                  <div className="hint">{t(LOC_KEY[locMsg])}</div>
                </div>
                <div className="err">{t("co.locErr")}</div>
              </div>

              <div className="f">
                <label htmlFor="slot">{t("co.slot")}</label>
                <select id="slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
                  {config.slots.map((s) => <option key={s} value={s}>{slotLabel(s)}</option>)}
                </select>
              </div>
              <div className="f">
                <label htmlFor="comment">{t("co.notes")}</label>
                <textarea id="comment" value={comment} placeholder={t("co.notesPh")} onChange={(e) => setComment(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <aside className="panel sum" aria-label={t("co.yourOrder")}>
          <h2 className="h3">{t("co.yourOrder")}</h2>
          <ul className="sum-list">
            {lines.map(({ product: p, qty }) => (
              <li key={p.id}>
                <ProductArt p={p} size="mini" />
                <div className="n">{pname(p.name)}<small>{t("co.line", { qty, price: money(p.price) })}</small></div>
                <div className="p">{money(p.price * qty)}</div>
              </li>
            ))}
          </ul>
          <Totals {...totals} rate={config.serviceRate} />
          {serverError !== null && <p className="alert" role="alert">{et(serverError)}</p>}
          <button className="btn wide big" type="submit" disabled={sending}>{sending ? t("co.sending") : t("co.confirm")}</button>
          <p className="note">{t("co.note")}</p>
        </aside>
      </form>
    </div>
  );
}
