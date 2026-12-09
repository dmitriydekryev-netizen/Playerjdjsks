"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { APPS, CATEGORIES, formatNumber, formatPrice, plural } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Icon, Logo } from "@/lib/icons";
import { ProductImage } from "@/components/ListingCard";
import { useSession } from "@/lib/session";
import { api, type ServerListing } from "@/lib/api";

export default function SellerPage() {
  const { ready, state, createListing, setSellerPrice, setSellerStock, unpublish, deleteServerListing, pushToast } = useStore();
  const session = useSession();
  const [serverListings, setServerListings] = useState<ServerListing[]>([]);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState("");
  const [appSlug, setAppSlug] = useState(APPS[0].slug);
  const [category, setCategory] = useState("coins");
  const [price, setPrice] = useState("499");
  const [qty, setQty] = useState("10");
  const [desc, setDesc] = useState("");
  const [auto, setAuto] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"products" | "orders" | "stats">("products");

  const mine = useMemo(() => state.customListings, [state.customListings]);
  const serverSales = useMemo(
    () => (session.serverUser ? session.orders.filter((o) => o.sellerId === session.serverUser?.id) : []),
    [session.orders, session.serverUser]
  );

  /* Объявления, созданные через серверное API (реальные записи в БД). */
  const loadServerListings = useCallback(async () => {
    if (!session.serverUser) return setServerListings([]);
    const res = await fetch(`/api/listings?seller=${encodeURIComponent(session.serverUser.id)}`, { cache: "no-store" });
    const json = await res.json();
    if (json?.ok) setServerListings(json.listings as ServerListing[]);
  }, [session.serverUser]);

  useEffect(() => {
    void loadServerListings();
  }, [loadServerListings]);
  const sales = state.orders.filter((o) => o.status === "completed" || o.status === "delivered");
  const revenue = sales.reduce((a, o) => a + o.total, 0);
  const commission = Math.round(revenue * 0.2);
  const filtered = mine.filter((l) => l.title.toLowerCase().includes(search.toLowerCase()));

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;
  if (!state.user) {
    return (
      <div className="container-page max-w-[560px] py-12 text-center sm:py-16">
        <div className="card p-6 sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <Icon name="tag" size={28} />
          </div>
          <h1 className="mt-3 text-[21px] font-extrabold sm:text-[23px]">Станьте продавцом Playerok</h1>
          <p className="mt-1 text-[13px] text-ink-2">
            Войдите в аккаунт, чтобы размещать товары, получать заказы и выводить выручку. Комиссия — 20%, выплата после подтверждения заказа.
          </p>
          <Link href="/auth" className="btn btn-primary mt-4 inline-flex h-11 px-6 text-[14px]">Войти и начать продавать</Link>
          <div className="mt-4 grid grid-cols-3 gap-2 text-left">
            {[
              { l: "Размещение", v: "0 ₽" },
              { l: "Комиссия", v: "20%" },
              { l: "Выплата", v: "1 час" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-soft p-2.5">
                <div className="text-[10px] font-bold uppercase text-ink-3">{s.l}</div>
                <div className="text-[15px] font-extrabold">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /**
   * Публикация: сначала на сервере (реальная запись в БД с проверкой прав),
   * локальный каталог обновляется только после успешного ответа.
   */
  const publish = async () => {
    const payload = {
      title,
      appSlug,
      categorySlug: category,
      price: Number(price) || 0,
      quantity: Number(qty) || 1,
      description: desc,
    };
    if (!session.serverUser) {
      pushToast("Войдите в аккаунт продавца, чтобы публиковать объявления", "err");
      return;
    }
    const res = await api.createListing(payload);
    if (!res.ok) {
      pushToast(res.error, "err");
      return;
    }
    createListing(payload);
    setTitle("");
    setDesc("");
    setStep(3);
    void loadServerListings();
  };

  return (
    <div className="container-page pt-4 sm:pt-5">
      {/* hero */}
      <div className="gradient-hero relative overflow-hidden rounded-[20px] p-5 text-white sm:rounded-[22px] sm:p-8">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="relative grid items-center gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[.2em] text-white/70">Центр продавца</span>
            <h1 className="mt-1.5 text-[22px] font-black leading-tight tracking-[-.02em] sm:text-[32px]">
              Продавайте игровые товары на Playerok
            </h1>
            <p className="mt-2 max-w-[460px] text-[12.5px] text-white/85 sm:text-[13px]">
              Бесплатное размещение, автовыдача, защита сделок и оплата на карту после подтверждения заказа покупателем.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setStep(2);
                  document.getElementById("new-product")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="btn h-10 bg-white px-4 text-[13px] text-ink hover:bg-brand-50 sm:h-11 sm:px-5 sm:text-[13.5px]"
              >
                <Icon name="plus" size={16} /> Разместить товар
              </button>
              <Link href="/how-it-works" className="btn h-10 bg-white/15 px-4 text-[13px] text-white hover:bg-white/25 sm:h-11 sm:px-5 sm:text-[13.5px]">
                Как это работает
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: "Товаров", v: mine.length + serverListings.length },
              { l: "Заказов", v: sales.length },
              { l: "Выручка", v: formatPrice(revenue) },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-white/12 p-2.5 backdrop-blur">
                <div className="text-[10px] font-bold uppercase text-white/60">{s.l}</div>
                <div className="mt-0.5 text-[15px] font-extrabold sm:text-[18px]">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_340px]">
        <div>
          {/* tabs */}
          <div className="flex gap-1.5 overflow-x-auto hide-scrollbar">
            {[
              { id: "products" as const, label: `Мои товары (${mine.length + serverListings.length})` },
              { id: "orders" as const, label: `Заказы (${sales.length})` },
              { id: "stats" as const, label: "Статистика" },
            ].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`chip ${tab === t.id ? "chip-active" : ""}`}>{t.label}</button>
            ))}
          </div>

          {tab === "products" && (
            <div className="card mt-3 overflow-hidden">
              <div className="flex items-center gap-2 border-b border-line p-3">
                <div className="flex flex-1 items-center gap-2 rounded-xl bg-soft px-3">
                  <Icon name="search" size={15} className="text-ink-3" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск по моим товарам" className="h-9 w-full bg-transparent text-[12.5px] outline-none" />
                </div>
                <button onClick={() => { setStep(2); document.getElementById("new-product")?.scrollIntoView({ behavior: "smooth" }); }} className="btn btn-primary h-9 px-3 text-[12px]">
                  <Icon name="plus" size={14} /> Товар
                </button>
              </div>
              {filtered.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-ink-3"><Icon name="tag" size={24} /></div>
                  <div className="mt-2 text-[14px] font-bold">Пока нет товаров</div>
                  <p className="mt-1 text-[12.5px] text-ink-2">Опубликуйте первое объявление — оно сразу появится в каталоге.</p>
                  <button onClick={() => { setStep(2); document.getElementById("new-product")?.scrollIntoView({ behavior: "smooth" }); }} className="btn btn-primary mt-3 h-10 px-4 text-[13px]">Разместить товар</button>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {serverListings.map((l) => (
                    <div key={l.id} className="p-3">
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-[12.5px] font-semibold line-clamp-2">{l.title}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-3">
                            <span className="rounded bg-[#E8F7EE] px-1.5 py-0.5 font-bold text-good">БД</span>
                            <span>{APPS.find((a) => a.slug === l.appSlug)?.name ?? l.appSlug}</span>
                            <span>· {l.status === "active" ? "активно" : "на паузе"}</span>
                          </div>
                        </div>
                        <button
                          onClick={async () => { await deleteServerListing(l.id); void loadServerListings(); }}
                          className="rounded-lg p-1.5 text-ink-3 hover:bg-soft hover:text-bad"
                          aria-label="Удалить объявление"
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-[320px]">
                        <label className="flex items-center gap-1.5 rounded-lg border border-line px-2">
                          <span className="text-[10.5px] text-ink-3">₽</span>
                          <input
                            defaultValue={l.price}
                            onBlur={async (e) => { await api.updateListing(l.id, { price: Math.max(10, Number(e.target.value.replace(/\D/g, "")) || 10) }); void loadServerListings(); }}
                            inputMode="numeric"
                            className="h-8 w-full bg-transparent text-[12.5px] font-bold outline-none"
                            aria-label="Цена"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 rounded-lg border border-line px-2">
                          <span className="text-[10.5px] text-ink-3">шт.</span>
                          <input
                            defaultValue={l.quantity}
                            onBlur={async (e) => { await api.updateListing(l.id, { quantity: Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0) }); void loadServerListings(); }}
                            inputMode="numeric"
                            className="h-8 w-full bg-transparent text-[12.5px] outline-none"
                            aria-label="Остаток"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                  {filtered.map((l) => {
                    const asListing = {
                      id: l.slug,
                      slug: l.slug,
                      title: l.title,
                      appSlug: l.appSlug,
                      appName: APPS.find((a) => a.slug === l.appSlug)?.name ?? "",
                      categorySlug: l.categorySlug,
                      categoryName: CATEGORIES.find((c) => c.slug === l.categorySlug)?.name ?? "",
                      sellerSlug: "you",
                      price: l.price,
                      discount: 0,
                      reviews: 0,
                      rating: 5,
                      delivery: "manual" as const,
                      platform: "PC",
                      region: "Любой регион",
                      quantity: l.quantity,
                      description: l.description,
                      attributes: [],
                      createdAt: l.createdAt,
                      popularity: 0,
                      imageSeed: 42,
                    };
                    return (
                      <div key={l.slug} className="p-3">
                        <div className="flex items-start gap-3">
                          <div className="w-14 shrink-0"><ProductImage listing={asListing} /></div>
                          <div className="min-w-0 flex-1">
                            <Link href={`/products/${l.slug}`} className="text-[12.5px] font-semibold line-clamp-2 hover:text-brand-600">{l.title}</Link>
                            <div className="mt-0.5 text-[11px] text-ink-3">
                              {`${asListing.appName} · ${asListing.categoryName} · ${new Date(l.createdAt).toLocaleDateString("ru-RU")}`}
                            </div>
                          </div>
                          <button onClick={() => unpublish(l.slug)} className="rounded-lg p-1.5 text-ink-3 hover:bg-soft hover:text-bad" aria-label="Снять с продажи">
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-[320px]">
                          <label className="flex items-center gap-1.5 rounded-lg border border-line px-2">
                            <span className="text-[10.5px] text-ink-3">₽</span>
                            <input
                              value={state.sellerPrices[l.slug] ?? l.price}
                              onChange={(e) => setSellerPrice(l.slug, Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))}
                              inputMode="numeric"
                              className="h-8 w-full bg-transparent text-[12.5px] font-bold outline-none"
                              aria-label="Цена"
                            />
                          </label>
                          <label className="flex items-center gap-1.5 rounded-lg border border-line px-2">
                            <span className="text-[10.5px] text-ink-3">шт.</span>
                            <input
                              value={state.sellerStock[l.slug] ?? l.quantity}
                              onChange={(e) => setSellerStock(l.slug, Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))}
                              inputMode="numeric"
                              className="h-8 w-full bg-transparent text-[12.5px] outline-none"
                              aria-label="Остаток"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "orders" && (
            <div className="card mt-3 overflow-hidden">
              <div className="flex items-center gap-2 border-b border-line p-3">
                <span className="text-[12.5px] font-extrabold">Заказы с сервера</span>
                <span className="rounded bg-[#E8F7EE] px-1.5 py-0.5 text-[10px] font-bold text-good">эскроу</span>
                {session.serverUser && (
                  <span className="ml-auto text-[11px] text-ink-3">{`${serverSales.length} ${plural(serverSales.length, ["заказ", "заказа", "заказов"])}`}</span>
                )}
              </div>
              {!session.serverUser ? (
                <div className="p-5 text-[12.5px] text-ink-2">
                  <Link href="/auth" className="font-bold text-brand-600">Войдите</Link> — продажи из БД с удержанием средств появятся здесь.
                </div>
              ) : serverSales.length === 0 ? (
                <div className="p-5 text-[12.5px] text-ink-2">Продаж через сервер пока нет.</div>
              ) : (
                <div className="divide-y divide-line">
                  {serverSales.map((o) => (
                    <div key={o.id} className="flex flex-wrap items-center gap-2 p-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-bold">{o.items.map((i) => i.title).join(", ")}</div>
                        <div className="text-[11px] text-ink-3">
                          {`${formatPrice(o.amount)} · комиссия ${formatPrice(o.commission)} · к выплате ${formatPrice(o.payout)}`}
                        </div>
                      </div>
                      <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${
                        o.status === "completed" ? "bg-[#E8F7EE] text-good"
                          : o.status === "delivered" ? "bg-blue-100 text-blue-800"
                          : o.status === "disputed" ? "bg-red-100 text-bad"
                          : o.status === "refunded" ? "bg-soft text-ink-2"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {o.status === "completed" ? "Завершён" : o.status === "delivered" ? "Выдан" : o.status === "disputed" ? "Спор" : o.status === "refunded" ? "Возврат" : "Ждёт выдачи"}
                      </span>
                      {o.status === "paid" && (
                        <button
                          onClick={async () => {
                            const res = await api.orderAction(o.id, "deliver");
                            if (!res.ok) return pushToast(res.error, "err");
                            pushToast("Товар отмечен как выданный — ждём подтверждения покупателя");
                            void session.reloadOrders();
                          }}
                          className="btn btn-primary h-8 px-2.5 text-[11.5px]"
                        >
                          Подтвердить выдачу
                        </button>
                      )}
                      <Link href="/chats" className="btn btn-ghost h-8 px-2.5 text-[11.5px]">Чат</Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "orders" && (
            <div className="card mt-3 overflow-hidden">
              {sales.length === 0 ? (
                <div className="p-8 text-center text-[12.5px] text-ink-2">Заказов пока нет. Как только покупатель оформит покупку, заказ появится здесь.</div>
              ) : (
                <div className="divide-y divide-line">
                  {sales.map((o) => (
                    <Link key={o.id} href="/orders" className="flex items-center gap-3 p-3 hover:bg-soft">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon name="history" size={16} /></div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-bold">{o.number} · {formatPrice(o.total)}</div>
                        <div className="truncate text-[11px] text-ink-3">{o.items.map((i) => i.title).join(", ")}</div>
                      </div>
                      <span className="rounded-md bg-soft px-2 py-0.5 text-[10.5px] font-bold text-ink-2">
                        {o.status === "delivered" ? "Выдан" : "Завершён"}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "stats" && (
            <div className="card mt-3 p-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { l: "Выручка", v: formatPrice(revenue) },
                  { l: "Комиссия 20%", v: formatPrice(commission) },
                  { l: "К выплате", v: formatPrice(revenue - commission) },
                  { l: "Средний чек", v: formatPrice(sales.length ? Math.round(revenue / sales.length) : 0) },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl bg-soft p-3">
                    <div className="text-[10px] font-bold uppercase text-ink-3">{s.l}</div>
                    <div className="text-[15px] font-extrabold">{s.v}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 space-y-2">
                {[
                  { l: "Просмотры объявлений", v: formatNumber(120 + mine.length * 37), pct: 64 },
                  { l: "Конверсия в заказ", v: "4,8%", pct: 48 },
                  { l: "Скорость ответа", v: "3 мин", pct: 86 },
                ].map((m) => (
                  <div key={m.l}>
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-ink-2">{m.l}</span>
                      <span className="font-bold">{m.v}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-soft">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${m.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* new product wizard */}
          <div id="new-product" className="mt-4">
            <div className="card p-4 sm:p-5">
              <div className="flex items-center gap-2">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold ${step >= n ? "bg-brand-500 text-white" : "bg-soft text-ink-3"}`}>{n}</span>
                    <span className={`text-[12px] font-semibold sm:text-[12.5px] ${step === n ? "text-ink" : "text-ink-3"}`}>
                      {n === 1 ? "Категория" : n === 2 ? "Детали и цена" : "Готово"}
                    </span>
                    {n < 3 && <span className="hidden h-px w-6 bg-line sm:block" />}
                  </div>
                ))}
              </div>

              {step === 1 && (
                <div className="mt-4">
                  <div className="mb-2 text-[13px] font-bold">Игра или приложение</div>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {APPS.slice(0, 12).map((a) => (
                      <button
                        key={a.slug}
                        onClick={() => setAppSlug(a.slug)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 ${appSlug === a.slug ? "border-brand-500 bg-brand-50/50" : "border-line hover:bg-soft"}`}
                      >
                        <Logo slug={a.slug} glyph={a.glyph} colors={a.colors} size={32} />
                        <span className="line-clamp-2 text-center text-[10px] font-semibold leading-tight">{a.name}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mb-2 mt-4 text-[13px] font-bold">Категория товара</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((c) => (
                      <button key={c.slug} onClick={() => setCategory(c.slug)} className={`chip !px-3 !py-1.5 !text-[12px] ${category === c.slug ? "chip-active" : ""}`}>{c.name}</button>
                    ))}
                  </div>
                  <button onClick={() => setStep(2)} className="btn btn-primary mt-4 h-10 px-5 text-[13px]">Далее</button>
                </div>
              )}

              {step === 2 && (
                <div className="mt-4 grid gap-2.5">
                  <Field label="Заголовок товара">
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: ⭐ 1 000 В-баксов | Автовыдача 24/7" className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                  </Field>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Field label="Цена, ₽">
                      <input value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                    </Field>
                    <Field label="В наличии, шт.">
                      <input value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                    </Field>
                  </div>
                  <Field label="Описание">
                    <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Что входит в товар, как проходит выдача, сроки, гарантии…" className="h-28 w-full rounded-lg border border-line p-2.5 text-[13px] outline-none focus:border-brand-400" />
                  </Field>
                  <label className="flex items-center gap-2 text-[13px] font-medium">
                    <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="h-4 w-4 accent-brand-500" />
                    Включить автовыдачу (моментальная выдача после оплаты)
                  </label>
                  <div className="flex gap-2">
                    <button onClick={() => setStep(1)} className="btn btn-ghost h-10 px-4 text-[13px]">Назад</button>
                    <button onClick={() => void publish()} className="btn btn-primary h-10 px-5 text-[13px]">Опубликовать товар</button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="mt-4 py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F7EE] text-good"><Icon name="check" size={26} /></div>
                  <div className="mt-2 text-[17px] font-extrabold">Товар опубликован!</div>
                  <p className="mt-1 text-[13px] text-ink-2">Он уже виден покупателям в каталоге. Управлять товарами можно выше.</p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <Link href="/catalog" className="btn btn-primary h-10 px-4 text-[13px]">Посмотреть в каталоге</Link>
                    <button onClick={() => setStep(1)} className="btn btn-ghost h-10 px-4 text-[13px]">Добавить ещё</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[86px]">
          <div className="card p-4">
            <div className="text-[14px] font-bold">Выплаты</div>
            <div className="mt-2 space-y-1.5 text-[12px]">
              <div className="flex justify-between"><span className="text-ink-2">Баланс</span><b>{formatPrice(state.user.balance)}</b></div>
              <div className="flex justify-between"><span className="text-ink-2">К выводу</span><b>{formatPrice(Math.max(0, state.user.balance))}</b></div>
              <div className="flex justify-between"><span className="text-ink-2">Комиссия</span><b>20%</b></div>
            </div>
            <Link href="/wallet" className="btn btn-primary mt-2.5 h-10 w-full text-[12.5px]">Вывести средства</Link>
          </div>

          <div className="card mt-3 p-4">
            <div className="text-[12.5px] font-bold">Как продавать быстрее</div>
            <ul className="mt-2 space-y-1.5 text-[11.5px] text-ink-2">
              {[
                "Пишите ключевые слова в заголовке",
                "Включайте автовыдачу — такие товары покупают в 3 раза чаще",
                "Отвечайте в чате в течение 5 минут",
                "Держите товар в наличии",
              ].map((t) => (
                <li key={t} className="flex gap-1.5"><Icon name="check" size={12} className="mt-0.5 shrink-0 text-good" /> {t}</li>
              ))}
            </ul>
          </div>

          <div className="mt-3 rounded-xl bg-brand-50 p-3 text-[11.5px] text-brand-800">
            {`Выплаты приходят на карту или баланс сразу после подтверждения получения. ${plural(mine.length, ["1 объявление", "объявления", "объявлений"])} уже активно.`}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-ink-3">{label}</span>
      {children}
    </label>
  );
}
