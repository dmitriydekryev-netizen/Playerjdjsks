"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { formatNumber, formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";

type AdminUser = { id: string; email: string; name: string; role: string; balance: number; held: number; blocked: boolean; createdAt: string };
type AdminListing = { id: string; title: string; sellerId: string; price: number; quantity: number; status: string; appSlug: string };
type AdminOrder = { id: string; amount: number; commission: number; status: string; buyerId: string; sellerId: string; createdAt: string };
type Payout = { id: string; userId: string; amount: number; method: string; requisites: string; status: string; createdAt: string };
type Dispute = { id: string; orderId: string; reason: string; status: string; createdAt: string };
type Audit = { id: string; actorId: string | null; action: string; target: string; createdAt: string };
type Promo = { id: string; code: string; kind: "percent" | "fixed"; value: number; minAmount: number; usageLimit: number; used: number; active: boolean };
type Review = { id: string; orderId: string; sellerId: string; rating: number; text: string; status: string; createdAt: string };
type Report = { id: string; target: string; kind: string; reason: string; status: string; createdAt: string };
type Overview = {
  users: AdminUser[];
  listings: AdminListing[];
  orders: AdminOrder[];
  payouts: Payout[];
  disputes: Dispute[];
  promos: Promo[];
  reviews: Review[];
  reports: Report[];
  audit: Audit[];
  platformRevenue: number;
  totals: { users: number; sellers: number; listings: number; orders: number; gmv: number; disputes: number; pendingPayouts: number; reports: number; promos: number };
};

const TABS = [
  { id: "overview", label: "Обзор" },
  { id: "users", label: "Пользователи" },
  { id: "listings", label: "Объявления" },
  { id: "orders", label: "Заказы" },
  { id: "payouts", label: "Выплаты" },
  { id: "disputes", label: "Споры" },
  { id: "reviews", label: "Отзывы" },
  { id: "reports", label: "Жалобы" },
  { id: "promos", label: "Промокоды" },
  { id: "audit", label: "Журнал" },
] as const;

const STATUS_LABEL: Record<string, string> = {
  paid: "Оплачен",
  delivered: "Выдан",
  completed: "Завершён",
  cancelled: "Отменён",
  refunded: "Возврат",
  disputed: "Спор",
  pending_payment: "Ожидает оплаты",
  pending: "Ожидает",
  processing: "В обработке",
  active: "Активно",
  paused: "Пауза",
  rejected: "Отклонено",
  open: "Открыт",
};

export default function AdminPanel() {
  const { pushToast } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("overview");
  const [data, setData] = useState<Overview | null>(null);
  const [denied, setDenied] = useState<null | "auth" | "role">(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(20);
  const [promoForm, setPromoForm] = useState({ code: "", kind: "percent" as "percent" | "fixed", value: "10", minAmount: "0", usageLimit: "100" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = await res.json();
      if (res.status === 401) return setDenied("auth");
      if (res.status === 403) return setDenied("role");
      if (!json.ok) throw new Error(json.error || "Ошибка загрузки");
      setData(json);
      setDenied(null);
    } catch (e) {
      pushToast(e instanceof Error ? e.message : "Не удалось загрузить данные", "err");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (url: string, payload: Record<string, unknown>, okText: string) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) return pushToast(json.error || "Не удалось выполнить действие", "err");
    pushToast(okText);
    void load();
  };

  if (denied) {
    return (
      <div className="container-page py-16">
        <div className="card mx-auto max-w-[480px] p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-600">
            <Icon name="shield" size={26} />
          </div>
          <h1 className="mt-3 text-[20px] font-extrabold">
            {denied === "auth" ? "Нужен вход в аккаунт администратора" : "Недостаточно прав"}
          </h1>
          <p className="mt-1 text-[13px] text-ink-2">
            {denied === "auth"
              ? "Панель управления доступна только после авторизации на сервере."
              : "Ваша роль не даёт доступа к админ-панели. Права проверяются на сервере."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {denied === "auth" && <Link href="/auth" className="btn btn-primary h-10 px-5 text-[13px]">Войти</Link>}
            {denied === "auth" && (
              <Link href="/admin/setup" className="btn btn-outline h-10 px-4 text-[13px]">
                Создать администратора
              </Link>
            )}
            <Link href="/" className="btn btn-outline h-10 px-4 text-[13px]">На главную</Link>
          </div>
          <div className="mt-4 rounded-xl bg-soft p-3 text-left text-[11.5px] text-ink-2">
            Первичное создание администратора: <code>POST /api/admin/bootstrap</code> с телом{" "}
            <code>{`{ "token": $BOOTSTRAP_TOKEN, "email", "password" }`}</code> — доступно только пока админов нет.
          </div>
        </div>
      </div>
    );
  }

  if (loading && !data) return <div className="container-page py-16 text-center text-ink-3">Загрузка панели…</div>;
  if (!data) return null;

  const t = data.totals;
  const newUsers = data.users.filter((u) => Date.now() - new Date(u.createdAt).getTime() < 7 * 86_400_000).length;
  const actions = [
    { n: t.disputes, l: "Споров ждут решения", tab: "disputes" as const },
    { n: t.pendingPayouts, l: "Заявок на вывод", tab: "payouts" as const },
    { n: t.reports, l: "Открытых жалоб", tab: "reports" as const },
  ].filter((a) => a.n > 0);
  const page = <T,>(rows: T[]) => rows.slice(0, limit);
  const More = ({ total }: { total: number }) =>
    total > limit ? (
      <button onClick={() => setLimit((l) => l + 20)} className="btn btn-outline mt-3 h-9 w-full text-[12px]">
        Показать ещё · осталось {total - limit}
      </button>
    ) : null;
  const filteredUsers = data.users.filter((u) => (q ? `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()) : true));
  const filteredListings = data.listings.filter((l) => (q ? l.title.toLowerCase().includes(q.toLowerCase()) : true));
  const needle = q.trim().toLowerCase();
  const hit = (...parts: (string | number | null | undefined)[]) =>
    !needle || parts.filter(Boolean).join(" ").toLowerCase().includes(needle);
  const orders = data.orders.filter((o) => hit(o.id, o.status, STATUS_LABEL[o.status]));
  const payouts = data.payouts.filter((p) => hit(p.requisites, p.method, p.status));
  const disputes = data.disputes.filter((d) => hit(d.orderId, d.reason, d.status));
  const reviews = data.reviews.filter((r) => hit(r.text, r.orderId));
  const reports = data.reports.filter((r) => hit(r.kind, r.target, r.reason));
  const promos = data.promos.filter((p) => hit(p.code));
  const audit = data.audit.filter((a) => hit(a.action, a.target));

  return (
    <div className="container-page pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-[22px] font-extrabold tracking-[-.02em] sm:text-[26px]">Админ-панель</h1>
        <span className="rounded-md bg-soft px-2 py-1 text-[11px] font-bold text-ink-2">server-enforced</span>
        <Link href="/admin/setup" className="text-[11.5px] font-semibold text-brand-600 hover:underline">
          Первичная настройка
        </Link>
        <button onClick={() => void load()} className="btn btn-outline ml-auto h-9 px-3 text-[12px]">
          <Icon name="refresh" size={14} /> Обновить
        </button>
      </div>

      <div className="scroll-x mt-3 flex gap-1.5">
        {TABS.map((x) => (
          <button
            key={x.id}
            onClick={() => {
              setTab(x.id);
              setLimit(20);
            }}
            className={`chip shrink-0 ${tab === x.id ? "chip-active" : ""}`}
          >
            {x.label}
            {x.id === "payouts" && t.pendingPayouts > 0 && <span className="ml-1 text-bad">{t.pendingPayouts}</span>}
            {x.id === "disputes" && t.disputes > 0 && <span className="ml-1 text-bad">{t.disputes}</span>}
            {x.id === "reports" && t.reports > 0 && <span className="ml-1 text-bad">{t.reports}</span>}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { l: "Пользователи", v: formatNumber(t.users) },
              { l: "Продавцы", v: formatNumber(t.sellers) },
              { l: "Активных объявлений", v: formatNumber(t.listings) },
              { l: "Заказов", v: formatNumber(t.orders) },
              { l: "Оборот (GMV)", v: formatPrice(t.gmv) },
              { l: "Доход площадки", v: formatPrice(data.platformRevenue) },
              { l: "Открытых споров", v: formatNumber(t.disputes) },
              { l: "Выплат в ожидании", v: formatNumber(t.pendingPayouts) },
              { l: "Новых за 7 дней", v: formatNumber(newUsers) },
              { l: "Открытых жалоб", v: formatNumber(t.reports) },
            ].map((x) => (
              <div key={x.l} className="card p-3">
                <div className="text-[10.5px] font-bold uppercase tracking-wide text-ink-3">{x.l}</div>
                <div className="mt-0.5 text-[18px] font-extrabold leading-tight">{x.v}</div>
              </div>
            ))}
          </div>
          {actions.length > 0 && (
            <div className="card mt-3 border-l-4 border-l-brand-500 p-3">
              <div className="text-[12.5px] font-extrabold">Требует внимания</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {actions.map((a) => (
                  <button key={a.l} onClick={() => setTab(a.tab)} className="chip hover:border-brand-400">
                    {a.l}: <b className="ml-1 text-bad">{a.n}</b>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <div className="card p-4">
              <h2 className="text-[14px] font-extrabold">Последние заказы</h2>
              <div className="mt-2 divide-y divide-line">
                {data.orders.slice(0, 6).map((o) => (
                  <div key={o.id} className="flex items-center gap-2 py-2 text-[12px]">
                    <span className="font-mono text-ink-3">{o.id.slice(4, 12)}</span>
                    <span className="font-bold">{formatPrice(o.amount)}</span>
                    <span className="ml-auto chip !px-2 !py-0.5 !text-[10.5px]">{STATUS_LABEL[o.status] || o.status}</span>
                  </div>
                ))}
                {data.orders.length === 0 && <div className="py-3 text-[12px] text-ink-3">Заказов пока нет</div>}
              </div>
            </div>
            <div className="card p-4">
              <h2 className="text-[14px] font-extrabold">Журнал действий</h2>
              <div className="mt-2 divide-y divide-line">
                {data.audit.slice(0, 6).map((a) => (
                  <div key={a.id} className="flex items-center gap-2 py-2 text-[11.5px]">
                    <Icon name="check" size={12} className="text-good" />
                    <span className="font-semibold">{a.action}</span>
                    <span className="truncate text-ink-3">{a.target}</span>
                    <span className="ml-auto shrink-0 text-ink-3">{new Date(a.createdAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                ))}
                {data.audit.length === 0 && <div className="py-3 text-[12px] text-ink-3">Событий пока нет</div>}
              </div>
            </div>
          </div>
        </>
      )}

      {tab !== "overview" && (
        <div className="mt-3 flex h-10 items-center gap-2 rounded-full bg-soft px-3.5">
          <Icon name="search" size={16} className="text-ink-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={
            tab === "users"
              ? "Поиск по имени или e-mail"
              : tab === "listings"
                ? "Поиск по названию объявления"
                : tab === "orders"
                  ? "Поиск по номеру заказа или статусу"
                  : tab === "promos"
                    ? "Поиск по коду промокода"
                    : "Поиск по тексту"
          }
          className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
        </div>
      )}

      {tab === "users" && (
        <div className="mt-3 space-y-2">
          {page(filteredUsers).map((u) => (
            <div key={u.id} className="card flex flex-wrap items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold">
                  {u.name} {u.blocked && <span className="text-bad">· заблокирован</span>}
                </div>
                <div className="truncate text-[11.5px] text-ink-3">{u.email} · {u.role}</div>
              </div>
              <div className="text-right text-[11.5px]">
                <div className="font-bold">{formatPrice(u.balance)}</div>
                <div className="text-ink-3">в холде {formatPrice(u.held)}</div>
              </div>
              <select
                value={u.role}
                onChange={(e) => void act("/api/admin/users", { userId: u.id, action: "role", role: e.target.value }, "Роль обновлена")}
                className="h-8 rounded-lg border border-line px-2 text-[12px]"
                aria-label={`Роль ${u.name}`}
              >
                {["user", "seller", "moderator", "admin"].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <button
                onClick={() => void act("/api/admin/users", { userId: u.id, action: u.blocked ? "unblock" : "block" }, u.blocked ? "Пользователь разблокирован" : "Пользователь заблокирован")}
                className={`btn h-8 px-2.5 text-[11.5px] ${u.blocked ? "btn-outline" : "btn-ghost text-bad"}`}
              >
                {u.blocked ? "Разблокировать" : "Блок"}
              </button>
            </div>
          ))}
          <More total={filteredUsers.length} />
        </div>
      )}

      {tab === "listings" && (
        <div className="mt-3 space-y-2">
          {page(filteredListings).map((l) => (
            <div key={l.id} className="card flex flex-wrap items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold">{l.title}</div>
                <div className="text-[11.5px] text-ink-3">{l.appSlug} · остаток {l.quantity} · {STATUS_LABEL[l.status] || l.status}</div>
              </div>
              <div className="text-[13px] font-extrabold">{formatPrice(l.price)}</div>
              <button
                onClick={() => void act("/api/admin/users", { userId: l.sellerId, action: "block" }, "Продавец заблокирован")}
                className="btn btn-ghost h-8 px-2.5 text-[11.5px] text-bad"
              >
                Заблокировать продавца
              </button>
            </div>
          ))}
          {filteredListings.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Объявлений на сервере пока нет</div>}
          <More total={filteredListings.length} />
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-3 space-y-2">
          {page(orders).map((o) => (
            <div key={o.id} className="card flex flex-wrap items-center gap-2 p-3 text-[12px]">
              <span className="font-mono text-ink-3">{o.id}</span>
              <span className="font-bold">{formatPrice(o.amount)}</span>
              <span className="text-ink-3">комиссия {formatPrice(o.commission)}</span>
              <span className="chip ml-auto !px-2 !py-0.5 !text-[10.5px]">{STATUS_LABEL[o.status] || o.status}</span>
            </div>
          ))}
          {orders.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Заказов пока нет</div>}
          <More total={orders.length} />
        </div>
      )}

      {tab === "payouts" && (
        <div className="mt-3 space-y-2">
          {page(payouts).map((p) => (
            <div key={p.id} className="card flex flex-wrap items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-bold">{formatPrice(p.amount)} · {p.method}</div>
                <div className="text-[11.5px] text-ink-3">{p.requisites} · {new Date(p.createdAt).toLocaleString("ru-RU")}</div>
              </div>
              <span className="chip !px-2 !py-0.5 !text-[10.5px]">{STATUS_LABEL[p.status] || p.status}</span>
              {p.status === "pending" && (
                <div className="flex gap-1.5">
                  <button onClick={() => void act("/api/admin/payouts", { payoutId: p.id, decision: "paid" }, "Выплата отмечена как исполненная")} className="btn btn-primary h-8 px-2.5 text-[11.5px]">Выплатить</button>
                  <button onClick={() => void act("/api/admin/payouts", { payoutId: p.id, decision: "rejected" }, "Заявка отклонена, средства возвращены")} className="btn btn-ghost h-8 px-2.5 text-[11.5px] text-bad">Отклонить</button>
                </div>
              )}
            </div>
          ))}
          {payouts.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Заявок на вывод нет</div>}
          <More total={payouts.length} />
        </div>
      )}

      {tab === "disputes" && (
        <div className="mt-3 space-y-2">
          {page(disputes).map((d) => {
            const order = data.orders.find((o) => o.id === d.orderId);
            const buyer = data.users.find((u) => u.id === order?.buyerId);
            const seller = data.users.find((u) => u.id === order?.sellerId);
            return (
            <div key={d.id} className="card p-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="font-mono text-ink-3">{d.orderId}</span>
                {order && <span className="font-bold">{formatPrice(order.amount)}</span>}
                <span className="chip !px-2 !py-0.5 !text-[10.5px]">{STATUS_LABEL[order?.status || ""] || order?.status}</span>
                <span className="chip ml-auto !px-2 !py-0.5 !text-[10.5px]">{STATUS_LABEL[d.status] || d.status}</span>
              </div>
              <div className="mt-1.5 grid gap-1 text-[11.5px] sm:grid-cols-2">
                <div className="rounded-lg bg-soft px-2 py-1">
                  <span className="text-ink-3">Покупатель: </span>
                  <span className="font-semibold">{buyer ? `${buyer.name} · ${buyer.email}` : order?.buyerId || "—"}</span>
                </div>
                <div className="rounded-lg bg-soft px-2 py-1">
                  <span className="text-ink-3">Продавец: </span>
                  <span className="font-semibold">{seller ? `${seller.name} · ${seller.email}` : order?.sellerId || "—"}</span>
                </div>
              </div>
              <p className="mt-1.5 text-[12.5px] text-ink-2">{d.reason}</p>
              {d.status === "open" && (
                <div className="mt-2 flex gap-1.5">
                  <button onClick={() => void act("/api/admin/disputes", { disputeId: d.id, inFavorOf: "buyer" }, "Спор закрыт в пользу покупателя")} className="btn btn-primary h-8 px-2.5 text-[11.5px]">Вернуть покупателю</button>
                  <button onClick={() => void act("/api/admin/disputes", { disputeId: d.id, inFavorOf: "seller" }, "Спор закрыт в пользу продавца")} className="btn btn-outline h-8 px-2.5 text-[11.5px]">В пользу продавца</button>
                </div>
              )}
            </div>
            );
          })}
          {disputes.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Открытых споров нет</div>}
          <More total={disputes.length} />
        </div>
      )}

      {tab === "reviews" && (
        <div className="mt-3 space-y-2">
          {page(reviews).map((r) => (
            <div key={r.id} className="card p-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="font-bold">{"★".repeat(r.rating)}<span className="text-ink-3">{"☆".repeat(5 - r.rating)}</span></span>
                <span className="font-mono text-[11px] text-ink-3">{r.orderId}</span>
                <span className="chip ml-auto !px-2 !py-0.5 !text-[10.5px]">{r.status === "published" ? "Опубликован" : "Скрыт"}</span>
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">{r.text}</p>
              <div className="mt-2 flex gap-1.5">
                <button
                  onClick={() => void act("/api/admin/reviews", { reviewId: r.id, status: r.status === "published" ? "hidden" : "published" }, r.status === "published" ? "Отзыв скрыт" : "Отзыв восстановлен")}
                  className="btn btn-outline h-8 px-2.5 text-[11.5px]"
                >
                  {r.status === "published" ? "Скрыть" : "Опубликовать"}
                </button>
              </div>
            </div>
          ))}
          {reviews.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Отзывов пока нет</div>}
          <More total={reviews.length} />
        </div>
      )}

      {tab === "reports" && (
        <div className="mt-3 space-y-2">
          {page(reports).map((r) => (
            <div key={r.id} className="card p-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="font-bold">{r.kind}</span>
                <span className="truncate font-mono text-[11px] text-ink-3">{r.target}</span>
                <span className="chip ml-auto !px-2 !py-0.5 !text-[10.5px]">{r.status === "open" ? "Открыта" : "Закрыта"}</span>
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">{r.reason}</p>
              {r.status === "open" && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button onClick={() => void act("/api/admin/reports", { reportId: r.id, action: "resolve" }, "Жалоба закрыта")} className="btn btn-primary h-8 px-2.5 text-[11.5px]">Закрыть</button>
                  <button onClick={() => void act("/api/admin/reports", { reportId: r.id, action: "blockSeller" }, "Продавец заблокирован, объявление скрыто")} className="btn btn-ghost h-8 px-2.5 text-[11.5px] text-bad">Заблокировать продавца</button>
                </div>
              )}
            </div>
          ))}
          {reports.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Жалоб нет</div>}
          <More total={reports.length} />
        </div>
      )}

      {tab === "promos" && (
        <div className="mt-3 space-y-3">
          <div className="card p-3">
            <div className="text-[12.5px] font-bold">Новый промокод</div>
            <div className="mt-2 grid gap-2 sm:grid-cols-5">
              <input value={promoForm.code} onChange={(e) => setPromoForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="КОД" className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
              <select value={promoForm.kind} onChange={(e) => setPromoForm((f) => ({ ...f, kind: e.target.value as "percent" | "fixed" }))} className="h-9 rounded-lg border border-line px-2 text-[12.5px]">
                <option value="percent">процент</option>
                <option value="fixed">рубли</option>
              </select>
              <input value={promoForm.value} onChange={(e) => setPromoForm((f) => ({ ...f, value: e.target.value.replace(/\D/g, "") }))} placeholder="скидка" className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
              <input value={promoForm.minAmount} onChange={(e) => setPromoForm((f) => ({ ...f, minAmount: e.target.value.replace(/\D/g, "") }))} placeholder="от суммы" className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
              <input value={promoForm.usageLimit} onChange={(e) => setPromoForm((f) => ({ ...f, usageLimit: e.target.value.replace(/\D/g, "") }))} placeholder="лимит" className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
            </div>
            <button
              onClick={() =>
                void act(
                  "/api/admin/promos",
                  { action: "create", ...promoForm, value: Number(promoForm.value), minAmount: Number(promoForm.minAmount), usageLimit: Number(promoForm.usageLimit) },
                  "Промокод создан"
                )
              }
              className="btn btn-primary mt-2 h-9 px-4 text-[12.5px]"
            >
              Создать
            </button>
          </div>
          {page(promos).map((p) => (
            <div key={p.id} className="card flex flex-wrap items-center gap-2 p-3 text-[12px]">
              <span className="font-mono font-bold">{p.code}</span>
              <span>{p.kind === "percent" ? `${p.value}%` : `${formatPrice(p.value)}`}</span>
              <span className="text-ink-3">от {formatPrice(p.minAmount)} · {p.used}/{p.usageLimit}</span>
              <button
                onClick={() => void act("/api/admin/promos", { action: "toggle", promoId: p.id }, p.active ? "Промокод выключен" : "Промокод включён")}
                className={`btn ml-auto h-8 px-2.5 text-[11.5px] ${p.active ? "btn-outline" : "btn-ghost"}`}
              >
                {p.active ? "Выключить" : "Включить"}
              </button>
            </div>
          ))}
          {promos.length === 0 && <div className="card p-6 text-center text-[12.5px] text-ink-2">Промокодов нет</div>}
          <More total={promos.length} />
        </div>
      )}

      {tab === "audit" && (
        <div className="card mt-3 divide-y divide-line">
          {page(audit).map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-2 p-2.5 text-[11.5px]">
              <span className="font-semibold">{a.action}</span>
              <span className="truncate text-ink-3">{a.target}</span>
              <span className="ml-auto text-ink-3">{new Date(a.createdAt).toLocaleString("ru-RU")}</span>
            </div>
          ))}
          {audit.length === 0 && <div className="p-6 text-center text-[12.5px] text-ink-2">Журнал пуст</div>}
          <More total={audit.length} />
        </div>
      )}
    </div>
  );
}
