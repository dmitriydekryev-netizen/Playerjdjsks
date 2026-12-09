/** Клиентский слой для обращения к серверному API. */

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; status: number; requiresProvider?: boolean };

async function request<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.ok === false) {
      return { ok: false, error: json?.error || `Ошибка ${res.status}`, status: res.status, requiresProvider: json?.requiresProvider };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Нет связи с сервером. Проверьте подключение.", status: 0 };
  }
}

export const api = {
  register: (p: { email: string; password: string; name: string }) =>
    request<{ user: ServerUser }>("/api/auth/register", { method: "POST", body: JSON.stringify(p) }),
  login: (p: { email: string; password: string }) =>
    request<{ user: ServerUser }>("/api/auth/login", { method: "POST", body: JSON.stringify(p) }),
  logout: () => request<Record<string, never>>("/api/auth/logout", { method: "POST" }),
  me: () => request<{ user: ServerUser | null }>("/api/auth/me"),
  createOrder: (p: { slug?: string; listingId?: string; qty: number; method: string; idempotencyKey?: string }) =>
    request<{ order: ServerOrder }>("/api/orders", { method: "POST", body: JSON.stringify(p) }),
  myOrders: () => request<{ orders: ServerOrder[] }>("/api/orders"),
  orderAction: (id: string, action: "deliver" | "complete" | "refund" | "dispute", reason?: string) =>
    request<{ order: ServerOrder }>(`/api/orders/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify({ action, reason }),
    }),
  topup: (amount: number) => request<{ balance: number; sandbox?: boolean }>("/api/wallet/topup", { method: "POST", body: JSON.stringify({ amount }) }),
  payouts: () => request<{ payouts: ServerPayout[]; ledger: ServerLedger[] }>("/api/wallet/payouts"),
  requestPayout: (p: { amount: number; method: string; requisites: string }) =>
    request<{ payout: ServerPayout }>("/api/wallet/payouts", { method: "POST", body: JSON.stringify(p) }),
  createListing: (p: { title: string; appSlug: string; categorySlug: string; price: number; quantity: number; description: string }) =>
    request<{ listing: ServerListing }>("/api/listings", { method: "POST", body: JSON.stringify(p) }),
  updateListing: (id: string, p: Partial<{ price: number; quantity: number; status: string; title: string; description: string }>) =>
    request<{ listing: ServerListing }>(`/api/listings/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(p) }),
  deleteListing: (id: string) => request<Record<string, never>>(`/api/listings/${encodeURIComponent(id)}`, { method: "DELETE" }),
  validatePromo: (code: string, amount: number) => request<{ code: string; discount: number }>("/api/promos/validate", { method: "POST", body: JSON.stringify({ code, amount }) }),
  leaveReview: (p: { orderId: string; rating: number; text: string }) => request<{ review: { id: string } }>("/api/reviews", { method: "POST", body: JSON.stringify(p) }),
  report: (p: { target: string; kind: "listing" | "chat" | "user" | "review"; reason: string }) =>
    request<{ ticket: string }>("/api/reports", { method: "POST", body: JSON.stringify(p) }),
};

export type ServerUser = {
  id: string;
  email: string;
  name: string;
  role: "user" | "seller" | "moderator" | "admin";
  balance: number;
  held: number;
  blocked: boolean;
};

export type ServerOrder = {
  id: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  commission: number;
  payout: number;
  status: string;
  createdAt: string;
  items: { listingId: string; title: string; price: number; qty: number }[];
};

export type ServerPayout = {
  id: string;
  amount: number;
  method: string;
  requisites: string;
  status: string;
  createdAt: string;
};

export type ServerLedger = {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  note: string;
  createdAt: string;
};

export type ServerListing = {
  id: string;
  title: string;
  price: number;
  quantity: number;
  status: string;
  appSlug: string;
  categorySlug: string;
};
