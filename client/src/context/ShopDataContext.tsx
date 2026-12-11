import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { api, ApiError } from "../lib/api";
import type { Config, Product } from "../types";

interface ShopData {
  products: Product[];
  config: Config;
  categories: string[];
}

const Ctx = createContext<ShopData | null>(null);

export function useShopData() {
  const v = useContext(Ctx);
  if (!v) throw new Error("ShopDataProvider kerak");
  return v;
}

// Mahsulotlar va narx qoidalari yuklanmaguncha ilova ochilmaydi.
// Bepul serverlar uxlab qolsa, birinchi javob 30-60 soniya kechikishi mumkin.
export function ShopDataProvider({ children }: { children: ReactNode }) {
  const { t, et } = useI18n();
  const [data, setData] = useState<ShopData | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [slow, setSlow] = useState(false);

  // Uxlab yotgan serverni uyg'otish: tarmoq xatosi yoki 5xx (masalan Netlify proxy 504)
  // bo'lsa, 3 soniyadan keyin o'zi qayta urinadi (taxminan 2 daqiqagacha).
  const load = useCallback(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setError(null);
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 4000);

    const attempt = (n: number) => {
      Promise.all([api.products(), api.config()])
        .then(([products, config]) => {
          if (cancelled) return;
          clearTimeout(slowTimer);
          setData({ products, config, categories: [...new Set(products.map((p) => p.cat))] });
        })
        .catch((e: unknown) => {
          if (cancelled) return;
          const status = e instanceof ApiError ? e.status : 0;
          if ((status === 0 || status >= 500) && n < 40) {
            timer = setTimeout(() => attempt(n + 1), 3000);
            return;
          }
          clearTimeout(slowTimer);
          setError(e);
        });
    };
    attempt(1);

    return () => {
      cancelled = true;
      clearTimeout(slowTimer);
      clearTimeout(timer);
    };
  }, []);

  useEffect(load, [load]);

  if (data) return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
  return (
    <div className="boot">
      <div className="boot-card">
        <span className="logo-mark" aria-hidden="true" />
        {error !== null ? (
          <>
            <h1>{t("boot.failTitle")}</h1>
            <p>{et(error)}</p>
            <button className="btn" onClick={load}>{t("boot.retry")}</button>
          </>
        ) : (
          <>
            <h1>{t("boot.loading")}</h1>
            <p>{slow ? t("boot.slow") : t("boot.wait")}</p>
          </>
        )}
      </div>
    </div>
  );
}
