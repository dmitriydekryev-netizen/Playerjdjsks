"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Listing } from "./catalog";

export type CartItem = { slug: string; qty: number };
export type User = {
  name: string;
  email: string;
  joined: string;
  balance: number;
  tokens: number;
  isSeller: boolean;
  sales: number;
  rating: number;
  reviews: number;
};
export type ChatMessage = {
  id: string;
  role: "me" | "seller" | "system";
  text: string;
  at: number;
};
export type OrderStatus = "waiting_payment" | "processing" | "delivered" | "completed" | "cancelled";
export type Order = {
  id: string;
  number: string;
  createdAt: number;
  items: { slug: string; title: string; appSlug: string; price: number; qty: number; sellerSlug: string }[];
  total: number;
  payment: string;
  status: OrderStatus;
  messages: ChatMessage[];
  reviewed?: boolean;
};
export type Notification = { id: string; title: string; text: string; at: number; read: boolean; href?: string };
export type Toast = { id: number; text: string; tone: "ok" | "info" | "err" };

type State = {
  cart: CartItem[];
  favorites: string[];
  user: User | null;
  orders: Order[];
  notifications: Notification[];
  supportMessages: ChatMessage[];
  sellerProducts: string[];
  viewed: string[];
};

const EMPTY: State = {
  cart: [],
  favorites: [],
  user: null,
  orders: [],
  notifications: [],
  supportMessages: [],
  sellerProducts: [],
  viewed: [],
};

const KEY = "playerok-state-v1";

type Ctx = {
  ready: boolean;
  state: State;
  addToCart: (slug: string, qty?: number) => void;
  removeFromCart: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clearCart: () => void;
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
  login: (name: string, email: string) => void;
  logout: () => void;
  placeOrder: (items: { slug: string; qty: number }[], payment: string, bonusUsed?: number) => Order | null;
  findOrder: (num: string) => Order | undefined;
  confirmOrder: (id: string) => void;
  cancelOrder: (id: string) => void;
  sendMessage: (orderId: string, text: string) => void;
  sendSupport: (text: string) => void;
  reviewOrder: (id: string, rating: number, text: string) => void;
  addTokens: (n: number) => void;
  topUpBalance: (n: number) => void;
  markNotificationsRead: () => void;
  addSellerProduct: (slug: string) => void;
  removeSellerProduct: (slug: string) => void;
  pushToast: (text: string, tone?: Toast["tone"]) => void;
  toasts: Toast[];
  cartCount: number;
  cartListings: { listing: Listing; qty: number }[];
  cartTotal: number;
};

const StoreContext = createContext<Ctx | null>(null);

const money = (n: number) => n.toLocaleString("ru-RU").replace(/,/g, " ");

function orderNumber() {
  const n = Math.floor(100000 + Math.random() * 899999);
  return `PL-${n}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<State>;
        setState({ ...EMPTY, ...parsed });
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const pushToast = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const notify = useCallback((title: string, text: string, href?: string) => {
    setState((s) => ({
      ...s,
      notifications: [
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, text, at: Date.now(), read: false, href },
        ...s.notifications,
      ].slice(0, 50),
    }));
  }, []);

  const addToCart = useCallback(
    (slug: string, qty = 1) => {
      setState((s) => {
        const existing = s.cart.find((c) => c.slug === slug);
        if (existing) return { ...s, cart: s.cart.map((c) => (c.slug === slug ? { ...c, qty: Math.min(99, c.qty + qty) } : c)) };
        return { ...s, cart: [...s.cart, { slug, qty }] };
      });
      pushToast("Товар добавлен в корзину");
    },
    [pushToast]
  );

  const removeFromCart = useCallback((slug: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((c) => c.slug !== slug) }));
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setState((s) => ({
      ...s,
      cart: qty <= 0 ? s.cart.filter((c) => c.slug !== slug) : s.cart.map((c) => (c.slug === slug ? { ...c, qty: Math.min(99, qty) } : c)),
    }));
  }, []);

  const clearCart = useCallback(() => setState((s) => ({ ...s, cart: [] })), []);

  const toggleFavorite = useCallback(
    (slug: string) => {
      setState((s) => {
        const has = s.favorites.includes(slug);
        pushToast(has ? "Удалено из избранного" : "Добавлено в избранное", has ? "info" : "ok");
        return { ...s, favorites: has ? s.favorites.filter((f) => f !== slug) : [slug, ...s.favorites] };
      });
    },
    [pushToast]
  );

  const isFavorite = useCallback((slug: string) => state.favorites.includes(slug), [state.favorites]);

  const login = useCallback(
    (name: string, email: string) => {
      setState((s) => ({
        ...s,
        user: {
          name,
          email,
          joined: new Date().toISOString(),
          balance: s.user?.balance ?? 0,
          tokens: s.user?.tokens ?? 640,
          isSeller: s.user?.isSeller ?? false,
          sales: s.user?.sales ?? 0,
          rating: 5,
          reviews: 0,
        },
      }));
      pushToast(`Добро пожаловать, ${name}!`);
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setState((s) => ({ ...s, user: null }));
    pushToast("Вы вышли из аккаунта", "info");
  }, [pushToast]);

  const placeOrder = useCallback<Ctx["placeOrder"]>(
    (items, payment, bonusUsed = 0) => {
      let created: Order | null = null;
      setState((s) => {
        const entries = items
          .map((i) => {
            const l = s.cart.find((c) => c.slug === i.slug);
            return l ? { cart: l } : null;
          })
          .filter(Boolean) as { cart: CartItem }[];
        if (!entries.length) return s;
        const goods = entries.map(({ cart }) => {
          const found = require_Lookup(cart.slug);
          return {
            slug: cart.slug,
            title: found?.title ?? "Товар",
            appSlug: found?.appSlug ?? "",
            price: found?.price ?? 0,
            qty: cart.qty,
            sellerSlug: found?.sellerSlug ?? "",
          };
        });
        const total = goods.reduce((a, b) => a + b.price * b.qty, 0) - bonusUsed;
        const order: Order = {
          id: `${Date.now()}`,
          number: orderNumber(),
          createdAt: Date.now(),
          items: goods,
          total: Math.max(0, total),
          payment,
          status: "processing",
          messages: [
            {
              id: `${Date.now()}-sys1`,
              role: "system",
              text: `Заказ ${orderNumber()} оплачен. Средства защищены гарантией Playerok и будут переведены продавцу после подтверждения получения товара.`,
              at: Date.now(),
            },
            {
              id: `${Date.now()}-sys2`,
              role: "seller",
              text: "Спасибо за заказ! Уже занимаюсь выдачей, это займёт пару минут. Если нужна помощь — напишите здесь.",
              at: Date.now(),
            },
          ],
        };
        created = order;
        return {
          ...s,
          orders: [order, ...s.orders],
          cart: s.cart.filter((c) => !items.some((i) => i.slug === c.slug)),
          user: s.user ? { ...s.user, tokens: s.user.tokens + Math.round(order.total * 0.04) } : s.user,
        };
      });
      if (created) {
        notify("Заказ оформлен", `Заказ ${(created as Order).number} на сумму ${money((created as Order).total)} ₽ создан`, "/orders");
        pushToast("Заказ успешно оформлен!");
        const orderId = (created as Order).id;
        const num = (created as Order).number;
        setTimeout(() => {
          setState((s) => ({
            ...s,
            orders: s.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    status: "delivered" as OrderStatus,
                    messages: [
                      ...o.messages,
                      {
                        id: `${Date.now()}-dlv`,
                        role: "seller" as const,
                        text: "Товар выдан ✅ Проверьте, пожалуйста, и нажмите «Подтвердить получение» — так я получу оплату. Спасибо за покупку!",
                        at: Date.now(),
                      },
                    ],
                  }
                : o
            ),
          }));
          notify("Товар выдан", `По заказу ${num} продавец выдал товар. Подтвердите получение.`, "/orders");
        }, 4200);
      }
      return created;
    },
    [notify, pushToast]
  );

  const confirmOrder = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) => (o.id === id ? { ...o, status: "completed" as OrderStatus } : o)),
        user: s.user ? { ...s.user, sales: s.user.sales + 1 } : s.user,
      }));
      pushToast("Получение подтверждено. Спасибо!");
    },
    [pushToast]
  );

  const cancelOrder = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === id
            ? {
                ...o,
                status: "cancelled" as OrderStatus,
                messages: [...o.messages, { id: `${Date.now()}-cnl`, role: "system" as const, text: "Заказ отменён. Средства возвращены на баланс покупателя.", at: Date.now() }],
              }
            : o
        ),
        user: s.user ? { ...s.user, balance: s.user.balance + (s.orders.find((o) => o.id === id)?.total ?? 0) } : s.user,
      }));
      pushToast("Заказ отменён, средства возвращены", "info");
    },
    [pushToast]
  );

  const sendMessage = useCallback((orderId: string, text: string) => {
    if (!text.trim()) return;
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId
          ? { ...o, messages: [...o.messages, { id: `${Date.now()}-me`, role: "me" as const, text, at: Date.now() }] }
          : o
      ),
    }));
    setTimeout(() => {
      const replies = [
        "Уже проверяю, секунду 🙌",
        "Да, всё верно, сейчас выдам товар.",
        "Напишите, пожалуйста, ваш игровой ID — ускорим выдачу.",
        "Спасибо за ожидание! Всё сделал, проверьте, пожалуйста.",
        "Могу помочь с активацией, пришлите скриншот.",
      ];
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                messages: [
                  ...o.messages,
                  { id: `${Date.now()}-rep`, role: "seller" as const, text: replies[Math.floor(Math.random() * replies.length)], at: Date.now() },
                ],
              }
            : o
        ),
      }));
    }, 1800);
  }, []);

  const sendSupport = useCallback((text: string) => {
    if (!text.trim()) return;
    setState((s) => ({
      ...s,
      supportMessages: [
        ...s.supportMessages,
        { id: `${Date.now()}-me`, role: "me", text, at: Date.now() },
        {
          id: `${Date.now()}-op`,
          role: "seller",
          text: "Здравствуйте! Я оператор поддержки Playerok. Уже изучаю ваш вопрос — ответим в течение пары минут.",
          at: Date.now() + 10,
        },
      ],
    }));
  }, []);

  const reviewOrder = useCallback(
    (id: string, rating: number, text: string) => {
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) => (o.id === id ? { ...o, reviewed: true } : o)),
      }));
      notify("Спасибо за отзыв!", `Вы поставили ${rating} из 5 за заказ.`);
      pushToast("Отзыв опубликован");
    },
    [notify, pushToast]
  );

  const addTokens = useCallback((n: number) => {
    setState((s) => ({ ...s, user: s.user ? { ...s.user, tokens: s.user.tokens + n } : s.user }));
  }, []);
  const topUpBalance = useCallback(
    (n: number) => {
      setState((s) => ({ ...s, user: s.user ? { ...s.user, balance: s.user.balance + n } : s.user }));
      pushToast(`Баланс пополнен на ${money(n)} ₽`);
    },
    [pushToast]
  );

  const markNotificationsRead = useCallback(() => {
    setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
  }, []);

  const addSellerProduct = useCallback(
    (slug: string) => {
      setState((s) => ({ ...s, sellerProducts: [slug, ...s.sellerProducts.filter((x) => x !== slug)] }));
      pushToast("Товар выставлен на продажу");
    },
    [pushToast]
  );
  const removeSellerProduct = useCallback((slug: string) => {
    setState((s) => ({ ...s, sellerProducts: s.sellerProducts.filter((x) => x !== slug) }));
  }, []);

  const findOrder = useCallback((num: string) => state.orders.find((o) => o.number === num || o.id === num), [state.orders]);

  const { cartListings, cartTotal, cartCount } = useMemo(() => {
    const list = state.cart
      .map((c) => {
        const listing = require_Lookup(c.slug);
        return listing ? { listing, qty: c.qty } : null;
      })
      .filter(Boolean) as { listing: Listing; qty: number }[];
    return {
      cartListings: list,
      cartTotal: list.reduce((a, b) => a + b.listing.price * b.qty, 0),
      cartCount: list.reduce((a, b) => a + b.qty, 0),
    };
  }, [state.cart]);

  const ctx: Ctx = {
    ready,
    state,
    addToCart,
    removeFromCart,
    setQty,
    clearCart,
    toggleFavorite,
    isFavorite,
    login,
    logout,
    placeOrder,
    findOrder,
    confirmOrder,
    cancelOrder,
    sendMessage,
    sendSupport,
    reviewOrder,
    addTokens,
    topUpBalance,
    markNotificationsRead,
    addSellerProduct,
    removeSellerProduct,
    pushToast,
    toasts,
    cartCount,
    cartListings,
    cartTotal,
  };

  return <StoreContext.Provider value={ctx}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

// Lookup is imported lazily to avoid a circular import at module init.
import { LISTING_BY_SLUG } from "./catalog";
function require_Lookup(slug: string): Listing | undefined {
  return LISTING_BY_SLUG[slug];
}
