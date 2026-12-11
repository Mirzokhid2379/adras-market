import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

const Ctx = createContext<(msg: string) => void>(() => undefined);
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState("");
  const timer = useRef<number>();
  const show = useCallback((m: string) => {
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(""), 1800);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className={"toast" + (msg ? " on" : "")} role="status">{msg}</div>
    </Ctx.Provider>
  );
}
