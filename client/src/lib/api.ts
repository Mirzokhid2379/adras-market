import type { Config, Order, OrderInput, Product, User } from "../types";

// message maydonida xato kodi turadi (masalan "bad_credentials"), matni useI18n().et() beradi
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api" + path, {
      credentials: "same-origin",
      ...init,
      headers: { ...(init?.body ? { "content-type": "application/json" } : {}), ...init?.headers },
    });
  } catch {
    throw new ApiError("network", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error || "generic", res.status);
  return data as T;
}

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
  config: () => req<Config>("/config"),
  products: () => req<{ products: Product[] }>("/products").then((r) => r.products),
  me: () => req<{ user: User | null }>("/auth/me").then((r) => r.user),
  login: (login: string, password: string) => req<{ user: User }>("/auth/login", post({ login, password })).then((r) => r.user),
  register: (login: string, name: string, password: string) =>
    req<{ user: User }>("/auth/register", post({ login, name, password })).then((r) => r.user),
  logout: () => req<{ ok: boolean }>("/auth/logout", { method: "POST" }),
  createOrder: (input: OrderInput) => req<{ order: Order }>("/orders", post(input)).then((r) => r.order),
  orders: () => req<{ orders: Order[] }>("/orders").then((r) => r.orders),
  order: (id: string) => req<{ order: Order }>("/orders/" + encodeURIComponent(id)).then((r) => r.order),
};
