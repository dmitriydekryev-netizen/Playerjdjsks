"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { customListingToItem, registerCustomListings, type Listing } from "./catalog";
import { api } from "./api";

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
  bio?: string;
  avatarColor?: string;
  phone?: string;
  verified?: boolean;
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
export type Tx = {
  id: string;
  at: number;
  kind: "topup" | "purchase" | "order" | "promo" | "refund" | "tokens" | "payout" | "referral" | "review";
  title: string;
  amount: number;
  tokens?: number;
  meta?: string;
};
export type Promo = { code: string; kind: "percent" | "fixed" | "zero_commission"; value: number; min: number; note: string };
export type UserReview = {
  id: string;
  orderId: string;
  listingSlug: string;
  sellerSlug: string;
  rating: number;
  text: string;
  at: number;
  author: string;
};
export type GiveawayTicket = { giveawayId: string; tickets: number; at: number; prize: string; won?: boolean };
export type Referral = { invited: number; earned: number; code: string };
export type CustomListing = {
  slug: string;
  title: string;
  appSlug: string;
  categorySlug: string;
  price: number;
  quantity: number;
  description: string;
  createdAt: number;
};
export type Payout = { id: string; at: number; amount: number; method: string; requisites: string; status: "processing" | "paid" | "rejected" };
export type Question = { id: string; listingSlug: string; text: string; at: number; answer?: string };
export type ListingOverride = { price?: number; quantity?: number; published: boolean; custom?: { title: string; appSlug: string; categorySlug: string; price: number; quantity: number; description: string } };

type State = {
  cart: CartItem[];
  favorites: string[];
  user: User | null;
  orders: Order[];
  notifications: Notification[];
  supportMessages: ChatMessage[];
  sellerChats: Record<string, ChatMessage[]>;
  sellerProducts: string[];
  viewed: string[];
  tx: Tx[];
  promo: string | null;
  reviews: UserReview[];
  giveaways: GiveawayTicket[];
  referral: Referral;
  followed: string[];
  dailyClaimed: string | null;
  compare: string[];
  sellerPrices: Record<string, number>;
  sellerStock: Record<string, number>;
  customListings: CustomListing[];
  payouts: Payout[];
  questions: Question[];
};

const EMPTY: State = {
  cart: [],
  favorites: [],
  user: null,
  orders: [],
  notifications: [],
  supportMessages: [],
  sellerChats: {},
  sellerProducts: [],
  viewed: [],
  tx: [],
  promo: null,
  reviews: [],
  giveaways: [],
  referral: { invited: 0, earned: 0, code: "" },
  followed: [],
  dailyClaimed: null,
  compare: [],
  sellerPrices: {},
  sellerStock: {},
  customListings: [],
  payouts: [],
  questions: [],
};

function formatNum(n: number) {
  return n.toLocaleString("ru-RU").replace(/,/g, " ");
}

/** Действующие промокоды площадки. */
export const PROMOS: Promo[] = [
  { code: "PLAYEROK", kind: "percent", value: 10, min: 500, note: "−10% на заказ от 500 ₽" },
  { code: "WELCOME", kind: "fixed", value: 300, min: 1000, note: "−300 ₽ на первый заказ от 1 000 ₽" },
  { code: "GAMEON", kind: "percent", value: 15, min: 2000, note: "−15% на заказ от 2 000 ₽" },
  { code: "STEAM", kind: "fixed", value: 150, min: 300, note: "−150 ₽ на заказ от 300 ₽" },
  { code: "BOOST", kind: "percent", value: 7, min: 0, note: "−7% без минимальной суммы" },
];

export function findPromo(code: string): Promo | undefined {
  return PROMOS.find((p) => p.code === code.trim().toUpperCase());
}

export function promoDiscount(code: string | null, subtotal: number): number {
  const p = code ? findPromo(code) : undefined;
  if (!p || subtotal < p.min) return 0;
  return p.kind === "percent" ? Math.round((subtotal * p.value) / 100) : p.kind === "fixed" ? p.value : 0;
}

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
  sendSellerMessage: (sellerSlug: string, text: string) => void;
  reviewOrder: (id: string, rating: number, text: string) => void;
  addTokens: (n: number) => void;
  topUpBalance: (n: number) => void;
  markNotificationsRead: () => void;
  clearNotification: (id: string) => void;
  addSellerProduct: (slug: string) => void;
  removeSellerProduct: (slug: string) => void;
  pushToast: (text: string, tone?: Toast["tone"]) => void;
  /* --- расширенный функционал --- */
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
  topUp: (amount: number, method: string) => boolean;
  payFromBalance: (amount: number, title: string) => boolean;
  transferTokens: (toUser: string, amount: number) => boolean;
  claimDaily: () => boolean;
  addReview: (orderId: string, rating: number, text: string) => void;
  buyTicket: (giveawayId: string, prize: string, cost: number) => boolean;
  registerReferral: (name: string) => void;
  toggleFollow: (sellerSlug: string) => void;
  toggleCompare: (slug: string) => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "email" | "bio" | "phone" | "avatarColor">>) => void;
  setSellerPrice: (slug: string, price: number) => void | Promise<void>;
  setSellerStock: (slug: string, quantity: number) => void | Promise<void>;
  deleteServerListing: (listingId: string) => Promise<void>;
  unpublish: (slug: string) => void;
  createListing: (input: { title: string; appSlug: string; categorySlug: string; price: number; quantity: number; description: string }) => boolean;
  requestPayout: (amount: number, method: string, requisites: string) => boolean;
  askQuestion: (listingSlug: string, text: string) => void;
  reportListing: (listingSlug: string, reason: string) => void;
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
    let local: Partial<State> | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) local = JSON.parse(raw) as Partial<State>;
    } catch {}
    if (local) setState({ ...EMPTY, ...local, user: null });

    /* Аккаунт берём с сервера (cookie-сессия), а не из localStorage:
       магазинные данные (корзина, избранное, черновики) остаются локальными. */
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const json = await res.json();
        if (cancelled) return;
        const serverUser = json?.user as { name: string; email: string; balance: number; role: string } | null;
        if (serverUser) {
          setState((s) => ({
            ...s,
            user: {
              name: serverUser.name,
              email: serverUser.email,
              joined: new Date().toISOString(),
              balance: serverUser.balance,
              tokens: s.user?.tokens ?? 640,
              isSeller: serverUser.role === "seller" || serverUser.role === "admin" || serverUser.role === "moderator",
              sales: s.user?.sales ?? 0,
              rating: 5,
              reviews: 0,
            },
          }));
        }
      } catch {}
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Пользовательские объявления попадают в клиентский каталог после восстановления стора. */
  useEffect(() => {
    registerCustomListings(state.customListings.map(customListingToItem));
  }, [state.customListings]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...state, user: null }));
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
    void fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setState((s) => ({ ...s, user: null }));
    pushToast("Вы вышли из аккаунта", "info");
  }, [pushToast]);

  const addTx = useCallback((tx: Omit<Tx, "id" | "at">) => {
    setState((s) => ({
      ...s,
      tx: [{ ...tx, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: Date.now() }, ...s.tx].slice(0, 200),
    }));
  }, []);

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
        const createdOrder = created as Order;
        const listingTitles = createdOrder.items.map((i) => i.title).join(", ");
        notify("Заказ оформлен", `Заказ ${createdOrder.number} на сумму ${money(createdOrder.total)} ₽ создан`, "/orders");
        notify(
          "Средства защищены гарантом",
          `Оплата по заказу ${createdOrder.number} удерживается площадкой до подтверждения получения.`,
          "/orders"
        );
        pushToast("Заказ успешно оформлен!");
        pushToast(`+${Math.round(createdOrder.total * 0.04)} токенов за покупку`);
        if (bonusUsed > 0) {
          pushToast(`Скидка ${money(bonusUsed)} ₽ учтена в заказе`, "info");
        }
        addTx({
          kind: "order",
          title: `Оплата заказа ${createdOrder.number}`,
          amount: -createdOrder.total,
          meta: listingTitles.slice(0, 80),
        });
        if (state.promo) {
          addTx({ kind: "promo", title: `Промокод ${state.promo} применён`, amount: 0, meta: `Скидка ${money(bonusUsed)} ₽` });
        }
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
    [notify, pushToast, addTx, state.promo]
  );

  const confirmOrder = useCallback(
    (id: string) => {
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) => (o.id === id ? { ...o, status: "completed" as OrderStatus } : o)),
        user: s.user ? { ...s.user, sales: s.user.sales + 1 } : s.user,
      }));
      pushToast("Получение подтверждено. Спасибо!");
      notify("Сделка завершена", "Средства переведены продавцу. Оставьте отзыв о покупке.", "/orders");
    },
    [pushToast, notify]
  );

  const cancelOrder = useCallback(
    (id: string) => {
      let refunded = 0;
      setState((s) => {
        const target = s.orders.find((o) => o.id === id);
        if (!target || target.status === "cancelled") return s;
        refunded = target.total;
        return {
          ...s,
          orders: s.orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  status: "cancelled" as OrderStatus,
                  messages: [...o.messages, { id: `${Date.now()}-cnl`, role: "system" as const, text: `Заказ отменён. ${money(target.total)} ₽ возвращены на баланс покупателя.`, at: Date.now() }],
                }
              : o
          ),
          user: s.user ? { ...s.user, balance: s.user.balance + target.total } : s.user,
        };
      });
      if (refunded > 0) {
        addTx({ kind: "refund", title: "Возврат по отменённому заказу", amount: refunded, meta: "Средства зачислены на баланс" });
        notify("Возврат средств", `${money(refunded)} ₽ вернулись на баланс кошелька.`, "/wallet");
      }
      pushToast("Заказ отменён, средства возвращены", "info");
    },
    [pushToast, addTx, notify]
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

  const sendSellerMessage = useCallback((sellerSlug: string, text: string) => {
    if (!text.trim()) return;
    const id = `${Date.now()}`;
    setState((s) => ({
      ...s,
      sellerChats: {
        ...s.sellerChats,
        [sellerSlug]: [
          ...(s.sellerChats[sellerSlug] ?? []),
          { id: `${id}-me`, role: "me" as const, text: text.trim(), at: Date.now() },
        ],
      },
    }));
    setTimeout(() => {
      const replies = [
        "Здравствуйте! Да, товар в наличии, выдача в течение 5 минут после оплаты.",
        "Привет! Могу выдать сегодня же, напишите ваш игровой ник.",
        "Добрый день! Да, регион подходит, всё официально и без входа в аккаунт.",
        "Спасибо за вопрос! Если нужен другой объём — подскажу варианты.",
      ];
      setState((s) => ({
        ...s,
        sellerChats: {
          ...s.sellerChats,
          [sellerSlug]: [
            ...(s.sellerChats[sellerSlug] ?? []),
            { id: `${Date.now()}-rep`, role: "seller" as const, text: replies[Math.floor(Math.random() * replies.length)], at: Date.now() },
          ],
        },
        notifications: [
          { id: `${Date.now()}-msg`, title: "Новое сообщение от продавца", text: "@" + sellerSlug + " ответил в чате", at: Date.now(), read: false, href: "/chats" },
          ...s.notifications,
        ].slice(0, 50),
      }));
    }, 1600);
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

  const clearNotification = useCallback((id: string) => {
    setState((s) => ({ ...s, notifications: s.notifications.filter((n) => n.id !== id) }));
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


  /* ------------------------------ промокоды ------------------------------ */
  const applyPromo = useCallback(
    (code: string) => {
      const promo = findPromo(code);
      if (!promo) {
        pushToast("Промокод не найден", "err");
        return false;
      }
      const subtotal = state.cart.reduce((a, c) => a + (require_Lookup(c.slug)?.price ?? 0) * c.qty, 0);
      if (subtotal > 0 && subtotal < promo.min) {
        pushToast(`Промокод действует от ${money(promo.min)} ₽`, "err");
        return false;
      }
      setState((s) => ({ ...s, promo: promo.code }));
      pushToast(`Промокод ${promo.code}: ${promo.note}`);
      return true;
    },
    [pushToast, state.cart]
  );

  const clearPromo = useCallback(() => setState((s) => ({ ...s, promo: null })), []);

  /* ------------------------------- кошелёк ------------------------------- */
  const topUp = useCallback(
    (amount: number, method: string) => {
      if (!Number.isFinite(amount) || amount < 100) {
        pushToast("Минимальная сумма пополнения — 100 ₽", "err");
        return false;
      }
      setState((s) => ({ ...s, user: s.user ? { ...s.user, balance: s.user.balance + amount } : s.user }));
      addTx({ kind: "topup", title: `Пополнение · ${method}`, amount });
      notify("Баланс пополнен", `${money(amount)} ₽ зачислено через ${method}`, "/wallet");
      pushToast(`Баланс пополнен на ${money(amount)} ₽`);
      return true;
    },
    [addTx, notify, pushToast]
  );

  const payFromBalance = useCallback(
    (amount: number, title: string) => {
      const balance = state.user?.balance ?? 0;
      if (balance < amount) {
        pushToast("Недостаточно средств на балансе — пополните кошелёк", "err");
        return false;
      }
      setState((s) => ({ ...s, user: s.user ? { ...s.user, balance: s.user.balance - amount } : s.user }));
      addTx({ kind: "purchase", title, amount: -amount });
      return true;
    },
    [state.user, addTx, pushToast]
  );

  const transferTokens = useCallback(
    (toUser: string, amount: number) => {
      const tokens = state.user?.tokens ?? 0;
      if (!toUser.trim()) {
        pushToast("Укажите никнейм получателя", "err");
        return false;
      }
      if (amount < 10 || amount > tokens) {
        pushToast("Недостаточно токенов для перевода", "err");
        return false;
      }
      setState((s) => ({ ...s, user: s.user ? { ...s.user, tokens: s.user.tokens - amount } : s.user }));
      addTx({ kind: "tokens", title: `Перевод токенов @${toUser.replace(/^@/, "")}`, amount: 0, tokens: -amount });
      notify("Токены отправлены", `${formatNum(amount)} токенов ушли пользователю @${toUser.replace(/^@/, "")}`, "/wallet");
      pushToast("Токены отправлены");
      return true;
    },
    [state.user, addTx, notify, pushToast]
  );

  const claimDaily = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (state.dailyClaimed === today) {
      pushToast("Ежедневный бонус уже получен — возвращайтесь завтра", "info");
      return false;
    }
    setState((s) => ({
      ...s,
      dailyClaimed: today,
      user: s.user ? { ...s.user, tokens: s.user.tokens + 100 } : s.user,
    }));
    addTx({ kind: "tokens", title: "Ежедневный бонус", amount: 0, tokens: 100 });
    pushToast("+100 токенов за ежедневный вход");
    return true;
  }, [state.dailyClaimed, addTx, pushToast]);

  /* ------------------------------- отзывы -------------------------------- */
  const addReview = useCallback(
    (orderId: string, rating: number, text: string) => {
      setState((s) => {
        const order = s.orders.find((o) => o.id === orderId);
        if (!order) return s;
        const item = order.items[0];
        const review: UserReview = {
          id: `${Date.now()}`,
          orderId,
          listingSlug: item?.slug ?? "",
          sellerSlug: item?.sellerSlug ?? "",
          rating,
          text: text.trim(),
          at: Date.now(),
          author: s.user?.name ?? "Покупатель",
        };
        return {
          ...s,
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, reviewed: true } : o)),
          reviews: [review, ...s.reviews],
          user: s.user ? { ...s.user, tokens: s.user.tokens + 50 } : s.user,
        };
      });
      addTx({ kind: "review", title: "Бонус за отзыв", amount: 0, tokens: 50 });
      notify("Спасибо за отзыв!", "Начислено 50 токенов за отзыв.", "/profile");
      pushToast("Отзыв опубликован, +50 токенов");
    },
    [addTx, notify, pushToast]
  );

  /* ----------------------------- розыгрыши ------------------------------- */
  const buyTicket = useCallback(
    (giveawayId: string, prize: string, cost: number) => {
      const tokens = state.user?.tokens ?? 0;
      if (tokens < cost) {
        pushToast(`Недостаточно токенов: нужно ${formatNum(cost)}`, "err");
        return false;
      }
      setState((s) => {
        const existing = s.giveaways.find((g) => g.giveawayId === giveawayId);
        return {
          ...s,
          user: s.user ? { ...s.user, tokens: s.user.tokens - cost } : s.user,
          giveaways: existing
            ? s.giveaways.map((g) => (g.giveawayId === giveawayId ? { ...g, tickets: g.tickets + 1 } : g))
            : [...s.giveaways, { giveawayId, tickets: 1, at: Date.now(), prize }],
        };
      });
      addTx({ kind: "tokens", title: `Билет розыгрыша: ${prize}`, amount: 0, tokens: -cost });
      pushToast("Билет куплен. Удачи в розыгрыше!");
      return true;
    },
    [state.user, addTx, pushToast]
  );

  /* --------------------------- реферальная ------------------------------- */
  const registerReferral = useCallback(
    (name: string) => {
      if (!name.trim()) {
        pushToast("Введите никнейм друга", "err");
        return;
      }
      setState((s) => ({
        ...s,
        referral: { ...s.referral, invited: s.referral.invited + 1, earned: s.referral.earned + 100 },
        user: s.user ? { ...s.user, balance: s.user.balance + 100 } : s.user,
      }));
      addTx({ kind: "referral", title: `Бонус за друга @${name.replace(/^@/, "")}`, amount: 100 });
      pushToast("Друг приглашён, +100 ₽ на баланс");
    },
    [addTx, pushToast]
  );

  /* --------------------------- прочие действия --------------------------- */
  const toggleFollow = useCallback(
    (sellerSlug: string) => {
      setState((s) => {
        const has = s.followed.includes(sellerSlug);
        pushToast(has ? "Вы отписались от продавца" : "Вы подписались на продавца", has ? "info" : "ok");
        return { ...s, followed: has ? s.followed.filter((f) => f !== sellerSlug) : [sellerSlug, ...s.followed] };
      });
    },
    [pushToast]
  );

  const toggleCompare = useCallback(
    (slug: string) => {
      setState((s) => {
        const has = s.compare.includes(slug);
        if (!has && s.compare.length >= 4) {
          pushToast("В сравнении не больше 4 товаров", "err");
          return s;
        }
        pushToast(has ? "Убрано из сравнения" : "Добавлено к сравнению", has ? "info" : "ok");
        return { ...s, compare: has ? s.compare.filter((c) => c !== slug) : [...s.compare, slug] };
      });
    },
    [pushToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, "name" | "email" | "bio" | "phone" | "avatarColor">>) => {
      setState((s) => ({ ...s, user: s.user ? { ...s.user, ...patch } : s.user }));
      pushToast("Профиль обновлён");
    },
    [pushToast]
  );

  /**
   * Изменение цены/остатка: сервер — источник истины для объявлений из БД,
   * локальный оверрайд остаётся для демо-объявлений кабинета.
   */
  const setSellerPrice = useCallback(
    async (slug: string, price: number) => {
      if (slug.startsWith("srv:")) {
        const res = await api.updateListing(slug.slice(4), { price });
        if (!res.ok) return pushToast(res.error, "err");
        pushToast("Цена обновлена на сервере");
        return;
      }
      setState((s) => ({ ...s, sellerPrices: { ...s.sellerPrices, [slug]: price } }));
      pushToast("Цена обновлена");
    },
    [pushToast]
  );

  const setSellerStock = useCallback(async (slug: string, quantity: number) => {
    if (slug.startsWith("srv:")) {
      const res = await api.updateListing(slug.slice(4), { quantity });
      if (!res.ok) return pushToast(res.error, "err");
      pushToast("Остаток обновлён на сервере");
      return;
    }
    setState((s) => ({ ...s, sellerStock: { ...s.sellerStock, [slug]: quantity } }));
  }, [pushToast]);

  /** Удаление объявления: серверное, если оно пришло из БД. */
  const deleteServerListing = useCallback(
    async (listingId: string) => {
      const res = await api.deleteListing(listingId);
      if (!res.ok) return pushToast(res.error, "err");
      pushToast("Объявление удалено", "info");
    },
    [pushToast]
  );

  const unpublish = useCallback(
    (slug: string) => {
      setState((s) => ({ ...s, sellerProducts: s.sellerProducts.filter((x) => x !== slug) }));
      pushToast("Товар снят с продажи", "info");
    },
    [pushToast]
  );

  const createListing = useCallback<Ctx["createListing"]>(
    (input) => {
      if (input.title.trim().length < 5) {
        pushToast("Заголовок слишком короткий (мин. 5 символов)", "err");
        return false;
      }
      if (!Number.isFinite(input.price) || input.price < 10) {
        pushToast("Укажите цену от 10 ₽", "err");
        return false;
      }
      if (!input.description.trim()) {
        pushToast("Добавьте описание товара", "err");
        return false;
      }
      const slug = `my-${Date.now().toString(36)}`;
      setState((s) => ({
        ...s,
        customListings: [
          { ...input, title: input.title.trim(), description: input.description.trim(), slug, createdAt: Date.now() },
          ...s.customListings,
        ],
        sellerProducts: [slug, ...s.sellerProducts],
        user: s.user ? { ...s.user, isSeller: true } : s.user,
      }));
      notify("Товар опубликован", `«${input.title.trim()}» уже в каталоге и доступен покупателям.`, "/seller");
      pushToast("Товар опубликован и виден покупателям");
      return true;
    },
    [notify, pushToast]
  );

  const requestPayout = useCallback(
    (amount: number, method: string, requisites: string) => {
      const balance = state.user?.balance ?? 0;
      if (!Number.isFinite(amount) || amount < 500) {
        pushToast("Минимальная сумма вывода — 500 ₽", "err");
        return false;
      }
      if (amount > balance) {
        pushToast("Недостаточно средств на балансе", "err");
        return false;
      }
      if (!requisites.trim()) {
        pushToast("Укажите реквизиты для выплаты", "err");
        return false;
      }
      const id = `${Date.now()}`;
      setState((s) => ({
        ...s,
        user: s.user ? { ...s.user, balance: s.user.balance - amount } : s.user,
        payouts: [{ id, at: Date.now(), amount, method, requisites: requisites.trim(), status: "processing" }, ...s.payouts],
      }));
      addTx({ kind: "payout", title: `Вывод средств · ${method}`, amount: -amount, meta: "Заявка в обработке" });
      notify("Заявка на вывод создана", `${money(amount)} ₽ будут переведены в течение 24 часов.`, "/wallet");
      pushToast("Заявка на вывод создана");
      return true;
    },
    [state.user, addTx, notify, pushToast]
  );

  const askQuestion = useCallback(
    (listingSlug: string, text: string) => {
      if (text.trim().length < 5) {
        pushToast("Напишите вопрос подробнее", "err");
        return;
      }
      const question: Question = { id: `${Date.now()}`, listingSlug, text: text.trim(), at: Date.now() };
      setState((s) => ({ ...s, questions: [question, ...s.questions] }));
      pushToast("Вопрос отправлен продавцу");
      setTimeout(() => {
        setState((s) => ({
          ...s,
          questions: s.questions.map((q) =>
            q.id === question.id
              ? { ...q, answer: "Здравствуйте! Да, товар в наличии, выдача после оплаты. Если нужен другой объём — напишите в чат заказа." }
              : q
          ),
          notifications: [
            {
              id: `${Date.now()}-q`,
              title: "Продавец ответил на вопрос",
              text: "Ответ появился на странице объявления.",
              at: Date.now(),
              read: false,
              href: `/products/${listingSlug}`,
            },
            ...s.notifications,
          ],
        }));
        pushToast("Продавец ответил на ваш вопрос");
      }, 3500);
    },
    [pushToast]
  );

  const reportListing = useCallback(
    (listingSlug: string, reason: string) => {
      notify("Жалоба принята", `Объявление проверят модераторы: ${reason}`, "/help");
      pushToast("Жалоба отправлена модерации");
    },
    [notify, pushToast]
  );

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
    sendSellerMessage,
    reviewOrder,
    addTokens,
    topUpBalance,
    markNotificationsRead,
    clearNotification,
    addSellerProduct,
    removeSellerProduct,
    pushToast,
    applyPromo,
    clearPromo,
    topUp,
    payFromBalance,
    transferTokens,
    claimDaily,
    addReview,
    buyTicket,
    registerReferral,
    toggleFollow,
    toggleCompare,
    updateProfile,
    setSellerPrice,
    deleteServerListing,
    setSellerStock,
    unpublish,
    createListing,
    requestPayout,
    askQuestion,
    reportListing,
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
import { resolveListing } from "./catalog";
function require_Lookup(slug: string): Listing | undefined {
  return resolveListing(slug);
}
