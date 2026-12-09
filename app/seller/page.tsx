"use client";

import Link from "next/link";
import { useState } from "react";
import { APPS, APP_BY_SLUG, CATEGORIES, LISTINGS, formatPrice, formatNumber, plural } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Icon, Logo } from "@/lib/icons";
import { ProductImage } from "@/components/ListingCard";

export default function SellerPage() {
  const { ready, state, addSellerProduct, removeSellerProduct, setSellerPrice, setSellerStock, unpublish, pushToast } = useStore();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState("");
  const [appSlug, setAppSlug] = useState(APPS[0].slug);
  const [category, setCategory] = useState("coins");
  const [price, setPrice] = useState("499");
  const [qty, setQty] = useState("10");
  const [desc, setDesc] = useState("");
  const [auto, setAuto] = useState(true);
  const [created, setCreated] = useState<{ title: string; price: string }[]>([]);

  const isSeller = !!state.user?.isSeller || state.sellerProducts.length > 0;
  const mySales = state.orders.filter((o) => o.status === "completed" || o.status === "delivered");
  const revenue = mySales.reduce((a, o) => a + Math.round(o.total * 0.8), 0);

  const publish = () => {
    if (title.trim().length < 5) return pushToast("Заголовок слишком короткий (мин. 5 символов)", "err");
    if (Number(price) < 10) return pushToast("Укажите цену от 10 ₽", "err");
    if (!desc.trim()) return pushToast("Добавьте описание товара", "err");
    const sample = LISTINGS.find((l) => l.appSlug === appSlug && l.categorySlug === category) ?? LISTINGS[0];
    addSellerProduct(sample.slug);
    setCreated((c) => [{ title, price }, ...c]);
    pushToast("Товар опубликован и доступен покупателям");
    setTitle("");
    setDesc("");
    setStep(3);
  };

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;
  if (!state.user) {
    return (
      <div className="container-page py-16 text-center max-w-[560px]">
        <div className="card p-8">
          <div className="w-16 h-16 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto"><Icon name="wallet" size={28} /></div>
          <h1 className="mt-3 font-extrabold text-[22px]">Станьте продавцом Playerok</h1>
          <p className="text-[13px] text-ink-2 mt-1">Войдите в аккаунт, чтобы размещать товары, получать заказы и выводить выручку.</p>
          <Link href="/auth" className="btn btn-primary h-11 px-6 mt-4 text-[14px] inline-flex">Войти и начать продавать</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page pt-5">
      <div className="rounded-[22px] gradient-hero p-6 sm:p-8 text-white relative overflow-hidden">
        <div className="absolute -right-16 -top-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="relative grid lg:grid-cols-[1.2fr_1fr] gap-6 items-center">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[.2em] text-white/70">Центр продавца</span>
            <h1 className="mt-1.5 font-black text-[26px] sm:text-[34px] leading-tight tracking-[-.02em]">Продавайте игровые товары<br />на Playerok</h1>
            <p className="mt-2 text-white/85 text-[13px] max-w-[460px]">
              Бесплатное размещение, автовыдача, защита сделок и оплата на карту после подтверждения заказа покупателем.
            </p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => { setStep(2); document.getElementById("new-product")?.scrollIntoView({ behavior: "smooth" }); }} className="btn bg-white text-ink h-11 px-5 text-[13.5px] hover:bg-brand-50">Разместить товар</button>
              <Link href="/how-it-works" className="btn bg-white/15 text-white h-11 px-5 text-[13.5px] hover:bg-white/25">Как это работает</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: "Комиссия", v: "до 20%", s: "с продажи" },
              { l: "Выдача", v: "24/7", s: "автоматически" },
              { l: "Выплаты", v: "1 час", s: "после сделки" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl bg-white/12 backdrop-blur p-3">
                <div className="text-[10.5px] uppercase font-bold text-white/60">{s.l}</div>
                <div className="text-[19px] font-extrabold mt-0.5">{s.v}</div>
                <div className="text-[10.5px] text-white/60">{s.s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-4 mt-4 items-start">
        <div id="new-product">
          <div className="card p-5">
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex items-center gap-2">
                  <span className={`w-7 h-7 rounded-full text-[12px] font-bold flex items-center justify-center ${step >= n ? "bg-brand-500 text-white" : "bg-soft text-ink-3"}`}>{n}</span>
                  <span className={`text-[12.5px] font-semibold ${step === n ? "text-ink" : "text-ink-3"}`}>
                    {n === 1 ? "Категория" : n === 2 ? "Детали и цена" : "Готово"}
                  </span>
                  {n < 3 && <span className="w-8 h-px bg-line" />}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="mt-4">
                <div className="text-[13px] font-bold mb-2">Игра или приложение</div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {APPS.slice(0, 12).map((a) => (
                    <button
                      key={a.slug}
                      onClick={() => setAppSlug(a.slug)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 ${appSlug === a.slug ? "border-brand-500 bg-brand-50/50" : "border-line hover:bg-soft"}`}
                    >
                      <Logo slug={a.slug} glyph={a.glyph} colors={a.colors} size={34} />
                      <span className="text-[10.5px] font-semibold text-center leading-tight line-clamp-2">{a.name}</span>
                    </button>
                  ))}
                </div>
                <div className="text-[13px] font-bold mt-4 mb-2">Категория товара</div>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <button key={c.slug} onClick={() => setCategory(c.slug)} className={`chip !py-1.5 !px-3 !text-[12px] ${category === c.slug ? "chip-active" : ""}`}>{c.name}</button>
                  ))}
                </div>
                <button onClick={() => setStep(2)} className="btn btn-primary h-10 px-5 mt-4 text-[13px]">Далее</button>
              </div>
            )}

            {step === 2 && (
              <div className="mt-4 grid gap-2.5">
                <Field label="Заголовок товара">
                  <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: ⭐ 1 000 В-баксов | Автовыдача 24/7" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                </Field>
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Цена, ₽">
                    <input value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                  </Field>
                  <Field label="В наличии, шт.">
                    <input value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} inputMode="numeric" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                  </Field>
                </div>
                <Field label="Описание">
                  <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Что входит в товар, как проходит выдача, сроки, гарантии…" className="w-full h-28 rounded-lg border border-line p-2.5 text-[13px] outline-none focus:border-brand-400" />
                </Field>
                <label className="flex items-center gap-2 text-[13px] font-medium">
                  <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-brand-500 w-4 h-4" />
                  Включить автовыдачу (моментальная выдача после оплаты)
                </label>
                <div className="flex gap-2">
                  <button onClick={() => setStep(1)} className="btn btn-ghost h-10 px-4 text-[13px]">Назад</button>
                  <button onClick={publish} className="btn btn-primary h-10 px-5 text-[13px]">Опубликовать товар</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="mt-4 text-center py-4">
                <div className="w-14 h-14 rounded-full bg-[#E8F7EE] text-good mx-auto flex items-center justify-center"><Icon name="check" size={26} /></div>
                <div className="font-extrabold text-[18px] mt-2">Товар опубликован!</div>
                <p className="text-[13px] text-ink-2 mt-1">Он уже виден покупателям в каталоге. Управлять товарами можно ниже.</p>
                <button onClick={() => setStep(1)} className="btn btn-primary h-10 px-5 mt-3 text-[13px]">Добавить ещё товар</button>
              </div>
            )}
          </div>

          <div className="card mt-4 overflow-hidden">
            <div className="px-4 py-3 border-b border-line flex items-center justify-between">
              <span className="font-bold text-[14px]">Мои товары</span>
              <span className="text-[12px] text-ink-3">{state.sellerProducts.length} активных</span>
            </div>
            {state.sellerProducts.length === 0 ? (
              <div className="p-6 text-center text-[12.5px] text-ink-3">Пока нет размещённых товаров</div>
            ) : (
              <div className="divide-y divide-line">
                {state.sellerProducts.map((slug) => {
                  const l = LISTINGS.find((x) => x.slug === slug);
                  if (!l) return null;
                  return (
                    <div key={slug} className="p-3 flex items-center gap-3">
                      <div className="w-12 shrink-0"><ProductImage listing={l} /></div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12.5px] font-semibold line-clamp-1">{l.title}</div>
                        <div className="text-[11px] text-ink-3">{l.appName} · {`${formatNumber(l.reviews)} ${plural(l.reviews, ["отзыв", "отзыва", "отзывов"])}`}</div>
                      </div>
                      <input
                        value={state.sellerPrices[slug] ?? l.price}
                        onChange={(e) => setSellerPrice(slug, Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))}
                        inputMode="numeric"
                        className="w-[86px] h-8 rounded-lg border border-line px-2 text-[12.5px] font-bold outline-none focus:border-brand-400"
                        aria-label="Цена"
                      />
                      <input
                        value={state.sellerStock[slug] ?? l.quantity}
                        onChange={(e) => setSellerStock(slug, Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))}
                        inputMode="numeric"
                        className="w-[64px] h-8 rounded-lg border border-line px-2 text-[12.5px] outline-none focus:border-brand-400"
                        aria-label="Остаток"
                      />
                      <button onClick={() => unpublish(slug)} className="text-ink-3 hover:text-bad p-1" aria-label="Снять с продажи"><Icon name="trash" size={15} /></button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <aside className="card p-4 lg:sticky lg:top-[86px]">
          <div className="font-bold text-[14px]">Статистика продавца</div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { l: "Продажи", v: mySales.length },
              { l: "Товаров", v: state.sellerProducts.length },
              { l: "Рейтинг", v: (state.user?.rating ?? 5).toFixed(1) },
              { l: "Отзывы", v: state.reviews.length ? state.reviews.length : (state.user?.reviews ?? 0) },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-soft p-3">
                <div className="text-[10.5px] uppercase font-bold text-ink-3">{s.l}</div>
                <div className="text-[17px] font-extrabold">{s.v}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-soft p-3">
              <div className="text-[10.5px] uppercase font-bold text-ink-3">Выручка (80%)</div>
              <div className="text-[17px] font-extrabold">{formatPrice(revenue)}</div>
            </div>
            <div className="rounded-xl bg-soft p-3">
              <div className="text-[10.5px] uppercase font-bold text-ink-3">Баланс</div>
              <div className="text-[17px] font-extrabold">{formatPrice(state.user?.balance ?? 0)}</div>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-line p-3">
            <div className="text-[12.5px] font-bold mb-1.5">Заказы по моим товарам</div>
            {mySales.length === 0 ? (
              <div className="text-[11.5px] text-ink-3">Пока нет заказов. Как только покупатель оформит заказ, он появится здесь.</div>
            ) : (
              <div className="space-y-1.5">
                {mySales.slice(0, 4).map((o) => (
                  <div key={o.id} className="flex items-center gap-2 text-[11.5px]">
                    <span className="font-semibold">{o.number}</span>
                    <span className="text-ink-3 truncate flex-1">{o.items[0]?.title}</span>
                    <span className="font-bold">{formatPrice(o.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 rounded-xl border border-line p-3">
            <div className="text-[12.5px] font-bold mb-1.5">Как продавать быстрее</div>
            <ul className="space-y-1.5 text-[11.5px] text-ink-2">
              {["Пишите ключевые слова в заголовке", "Включайте автовыдачу — такие товары покупают в 3 раза чаще", "Отвечайте в чате в течение 5 минут", "Держите товар в наличии"].map((t) => (
                <li key={t} className="flex gap-1.5"><Icon name="check" size={12} className="text-good mt-0.5 shrink-0" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="mt-3 rounded-xl bg-brand-50 p-3 text-[11.5px] text-brand-800">
            Выплаты приходят на карту или баланс сразу после того, как покупатель подтвердит получение товара.
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold uppercase tracking-wide text-ink-3 mb-1">{label}</span>
      {children}
    </label>
  );
}
