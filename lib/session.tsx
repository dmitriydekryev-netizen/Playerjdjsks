"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, type ServerOrder, type ServerUser } from "./api";

type SessionCtx = {
  /** Пользователь серверной сессии (реальная авторизация, cookie httpOnly). */
  serverUser: ServerUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  orders: ServerOrder[];
  reloadOrders: () => Promise<void>;
};

const Ctx = createContext<SessionCtx | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [serverUser, setServerUser] = useState<ServerUser | null>(null);
  const [orders, setOrders] = useState<ServerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await api.me();
    if (res.ok) {
      setServerUser(res.data.user);
      const o = await api.myOrders();
      if (o.ok) setOrders(o.data.orders);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    if (!res.ok) return { ok: false, error: res.error };
    setServerUser(res.data.user);
    void refresh();
    return { ok: true };
  }, [refresh]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.register({ name, email, password });
    if (!res.ok) return { ok: false, error: res.error };
    setServerUser(res.data.user);
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setServerUser(null);
    setOrders([]);
  }, []);

  const reloadOrders = useCallback(async () => {
    const res = await api.myOrders();
    if (res.ok) setOrders(res.data.orders);
  }, []);

  const value = useMemo(
    () => ({ serverUser, loading, refresh, login, register, logout, orders, reloadOrders }),
    [serverUser, loading, refresh, login, register, logout, orders, reloadOrders]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): SessionCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSession должен использоваться внутри SessionProvider");
  return ctx;
}
