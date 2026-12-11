import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useShopData } from "./ShopDataContext";
import type { Product } from "../types";

export interface CartLine {
  product: Product;
  qty: number;
}
interface CartValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  qtyOf: (id: number) => number;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
}

const KEY = "adras-cart";
const Ctx = createContext<CartValue | null>(null);

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("CartProvider kerak");
  return v;
}

function load(): Record<number, number> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, unknown>;
    const out: Record<number, number> = {};
    for (const [k, v] of Object.entries(raw)) {
      const id = Number(k), q = Number(v);
      if (Number.isInteger(id) && Number.isInteger(q) && q > 0) out[id] = Math.min(99, q);
    }
    return out;
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useShopData();
  const [map, setMap] = useState<Record<number, number>>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(map));
    } catch {
      /* xotira o'chirilgan bo'lishi mumkin */
    }
  }, [map]);

  const lines = useMemo(
    () => products.flatMap((p) => (map[p.id] > 0 ? [{ product: p, qty: map[p.id] }] : [])),
    [products, map]
  );
  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const subtotal = useMemo(() => lines.reduce((s, l) => s + l.product.price * l.qty, 0), [lines]);

  const qtyOf = useCallback((id: number) => map[id] || 0, [map]);
  const setQty = useCallback((id: number, qty: number) => {
    const q = Math.max(0, Math.min(99, qty));
    setMap((m) => {
      const next = { ...m };
      if (q) next[id] = q;
      else delete next[id];
      return next;
    });
  }, []);
  const clear = useCallback(() => setMap({}), []);

  const value = useMemo(() => ({ lines, count, subtotal, qtyOf, setQty, clear }), [lines, count, subtotal, qtyOf, setQty, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
