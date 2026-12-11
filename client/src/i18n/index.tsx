import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "../lib/api";
import type { Names } from "../types";
import { en, type Key } from "./en";
import { ru } from "./ru";
import { uz } from "./uz";

export type Lang = "uz" | "en" | "ru";
export const LANGS: { code: Lang; label: string; full: string }[] = [
  { code: "uz", label: "UZ", full: "O'zbekcha" },
  { code: "en", label: "EN", full: "English" },
  { code: "ru", label: "RU", full: "Русский" },
];
const DICTS: Record<Lang, Record<Key, string>> = { uz, en, ru };
const STORE = "adras-lang";

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORE);
    if (saved === "uz" || saved === "en" || saved === "ru") return saved;
  } catch {
    /* xotira o'chirilgan bo'lishi mumkin */
  }
  const nav = (navigator.language || "en").toLowerCase();
  if (nav.startsWith("ru")) return "ru";
  if (nav.startsWith("uz")) return "uz";
  return "en"; // AQShda standart til inglizcha
}

export interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key, params?: Record<string, string | number>) => string;
  name: (n: Names) => string;
  cat: (c: string) => string;
  tag: (tg: string) => string;
  slot: (s: string) => string;
  date: (iso: string) => string;
  /** API yoki tarmoq xatosini joriy tilda matnga aylantiradi */
  et: (e: unknown) => string;
}

const Ctx = createContext<I18n | null>(null);

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("LangProvider kerak");
  return v;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORE, l);
    } catch {
      /* e'tibor bermaymiz */
    }
  }, []);

  const value = useMemo<I18n>(() => {
    const dict = DICTS[lang];
    const has = (k: string): k is Key => k in en;
    const t: I18n["t"] = (key, params) => {
      let s = dict[key] ?? en[key];
      if (params) for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
      return s;
    };
    return {
      lang,
      setLang,
      t,
      name: (n) => n[lang] || n.en,
      cat: (c) => (has(`cat.${c}`) ? t(`cat.${c}` as Key) : c),
      tag: (tg) => (has(`tag.${tg}`) ? t(`tag.${tg}` as Key) : tg),
      slot: (s) => (has(`slot.${s}`) ? t(`slot.${s}` as Key) : s),
      date: (iso) => {
        const d = new Date(iso);
        if (lang === "en") return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(d);
        if (lang === "ru") return new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" }).format(d);
        return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      },
      et: (e) => {
        if (e instanceof ApiError) {
          const k = `err.${e.message}`;
          return has(k) ? t(k as Key) : t("err.generic");
        }
        return t("err.generic");
      },
    };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
