"use client";

import Link from "next/link";
import { useState } from "react";
import { Listing, SELLER_BY_SLUG, formatNumber, formatPrice, listingHref, reviewsFor, plural } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";
import { findPromo, promoDiscount, useStore } from "@/lib/store";
import { ListingCard, ProductImage } from "./ListingCard";
import { api } from "@/lib/api";

const PAYMENTS = [
  { id: "sbp", label: "СБП", hint: "по номеру телефона" },
  { id: "card", label: "Банковская карта", hint: "Visa · Mastercard · МИР" },
  { id: "balance", label: "Баланс Playerok", hint: "мгновенно, без комиссии" },
  { id: "crypto", label: "Криптовалюта", hint: "USDT · BTC · TON" },
];

export function ProductView({ listing, related }: { listing: Listing; related: Listing[] }) {
  const { addToCart, toggleFavorite, isFavorite, state, pushToast, toggleFollow, toggleCompare, askQuestion, reportListing, sendSellerMessage, addReview } = useStore();
  const questions = state.questions.filter((q) => q.listingSlug === listing.slug);
  const [question, setQuestion] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const seller = SELLER_BY_SLUG[listing.sellerSlug];
  const myReviews = state.reviews.filter((r) => r.sellerSlug === listing.sellerSlug);
  const reviews = [
    ...myReviews.map((r) => ({ id: r.id, author: r.author, rating: r.rating, text: r.text, date: "Только что", sellerSlug: r.sellerSlug })),
    ...reviewsFor(listing.sellerSlug, 8),
  ];
  const [qty, setQty] = useState(1);
  const [showFull, setShowFull] = useState(false);
  const [promo, setPromo] = useState("");
  const [promoOk, setPromoOk] = useState(false);

  const [useBonus, setUseBonus] = useState(false);
  const [payment, setPayment] = useState("sbp");
  const [tab, setTab] = useState<"desc" | "reviews" | "seller">("desc");
  const [imgIdx, setImgIdx] = useState(0);

  const subtotal = listing.price * qty;
  const discount = promoDiscount(promoOk ? promo.toUpperCase() : null, subtotal);
  const bonus = useBonus ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(1, subtotal - bonus - discount);
  const tokens = Math.round(total * 0.04);

  const buy = () => {
    addToCart(listing.slug, qty);
    window.location.href = "/checkout";
  };

  return (
    <div className="container-page pt-4">
      <nav className="flex items-center gap-1.5 text-[12px] text-ink-3 mb-3 flex-wrap">
        <Link href="/" className="hover:text-brand-600">Главная</Link>
        <Icon name="chevron-right" size={12} />
        <Link href={`/app/${listing.appSlug}/${listing.categorySlug}`} className="hover:text-brand-600">{listing.appName}</Link>
        <Icon name="chevron-right" size={12} />
        <Link href={`/app/${listing.appSlug}/${listing.categorySlug}`} className="hover:text-brand-600">{listing.categoryName}</Link>
      </nav>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
        <div>
          {/* Gallery + heading */}
          <div className="grid sm:grid-cols-[300px_1fr] gap-5">
            <div>
              <ProductImage listing={listing} size="big" className="w-full" />
              <div className="flex gap-2 mt-2">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 ${imgIdx === i ? "border-brand-500" : "border-transparent"}`}
                  >
                    <ProductImage listing={{ ...listing, imageSeed: listing.imageSeed + i * 47 }} className="w-full h-full !rounded-none" />
                  </button>
                ))}
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {listing.delivery === "auto" && (
                  <span className="inline-flex items-center gap-1 bg-[#E8F7EE] text-good text-[11px] font-bold px-2 py-1 rounded-md">
                    <Icon name="bolt" size={12} /> Автовыдача
                  </span>
                )}
                {listing.discount > 0 && (
                  <span className="bg-[#FDEFF3] text-bad text-[11px] font-bold px-2 py-1 rounded-md">-{listing.discount}%</span>
                )}
                <span className="bg-soft text-ink-2 text-[11px] font-semibold px-2 py-1 rounded-md">{listing.categoryName}</span>
              </div>
              <h1 className="mt-2.5 font-extrabold text-[22px] sm:text-[27px] leading-[1.2] tracking-[-.02em]">
                {listing.title}
              </h1>
              <div className="mt-2 flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                  <Stars value={listing.rating} size={13} /> {listing.rating.toFixed(1)}
                </span>
                <a href="#reviews" className="text-[13px] text-brand-600 font-semibold hover:underline">
                  {`${formatNumber(listing.reviews)} ${plural(listing.reviews, ["отзыв", "отзыва", "отзывов"])}`}
                </a>
                <span className="text-[12px] text-ink-3">Продано: {formatNumber(listing.reviews * 3 + 12)}</span>
              </div>

              <div className="mt-4 flex items-end gap-3">
                <span className="font-extrabold text-[30px] leading-none tracking-tight">{formatPrice(listing.price)}</span>
                {listing.oldPrice && <span className="text-[14px] text-ink-3 line-through">{formatPrice(listing.oldPrice)}</span>}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {listing.attributes.slice(0, 4).map((a) => (
                  <div key={a.label} className="rounded-xl bg-soft px-3 py-2">
                    <div className="text-[10.5px] text-ink-3 font-semibold uppercase tracking-wide">{a.label}</div>
                    <div className="text-[13px] font-semibold mt-0.5">{a.value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-ink-2">
                <span className="inline-flex items-center gap-1"><Icon name="shield" size={13} className="text-good" /> Гарантия Playerok</span>
                <span className="inline-flex items-center gap-1"><Icon name="refresh" size={13} className="text-brand-600" /> Возврат в течение 30 дней</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 border-b border-line flex gap-5">
            {[
              { id: "desc" as const, label: "Описание" },
              { id: "reviews" as const, label: `Отзывы (${formatNumber(listing.reviews)})` },
              { id: "seller" as const, label: "О продавце" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`pb-2.5 text-[14px] font-bold border-b-2 -mb-px transition ${tab === t.id ? "border-brand-500 text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "desc" && (
            <div className="py-4 text-[14px] leading-relaxed text-ink-2">
              <p className={showFull ? "" : "line-clamp-3"}>{listing.description}</p>
              <button onClick={() => setShowFull((v) => !v)} className="text-[13px] font-semibold text-brand-600 mt-1 hover:underline">
                {showFull ? "Свернуть" : "ещё"}
              </button>
              <div className="mt-4 card p-4">
                <div className="font-bold text-[14px] text-ink">Характеристики</div>
                <div className="mt-2 divide-y divide-line">
                  {[
                    { label: "Игра / приложение", value: listing.appName },
                    { label: "Категория", value: listing.categoryName },
                    ...listing.attributes,
                    { label: "Доступно к покупке", value: `${listing.quantity} шт.` },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between gap-3 py-2 text-[13px]">
                      <span className="text-ink-3">{r.label}</span>
                      <span className="font-semibold text-ink text-right">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 rounded-2xl bg-soft p-4 flex gap-3">
                <Icon name="shield" size={22} className="text-brand-600 shrink-0" />
                <div>
                  <div className="font-bold text-[13.5px] text-ink">Покупка защищена Playerok</div>
                  <p className="text-[12.5px] text-ink-2 mt-1 leading-relaxed">
                    После оплаты деньги хранятся на счёте площадки. Если товар не будет выдан или не соответствует описанию, вы можете открыть спор и вернуть средства в течение 24 часов.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === "reviews" && (
            <div id="reviews" className="py-4">
              <div className="card p-4 flex items-center gap-5 flex-wrap">
                <div className="text-center">
                  <div className="text-[34px] font-extrabold leading-none">{seller.rating.toFixed(1)}</div>
                  <Stars value={seller.rating} size={14} />
                  <div className="text-[11px] text-ink-3 mt-1">{`${formatNumber(seller.reviews)} ${plural(seller.reviews, ["отзыв", "отзыва", "отзывов"])}`}</div>
                </div>
                <div className="flex-1 min-w-[180px] space-y-1">
                  {[5, 4, 3, 2, 1].map((s) => {
                    const pct = s === 5 ? 91 : s === 4 ? 6 : s === 3 ? 2 : s === 2 ? 0.6 : 0.4;
                    return (
                      <div key={s} className="flex items-center gap-2 text-[11px]">
                        <span className="w-3 text-ink-3">{s}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-soft overflow-hidden">
                          <div className="h-full rounded-full bg-[#FFC33A]" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-8 text-right text-ink-3">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {myReviews.length > 0 && (
                <div className="mt-3 rounded-xl bg-[#E8F7EE] px-3 py-2 text-[12px] font-semibold text-good flex items-center gap-1.5">
                  <Icon name="check" size={14} /> Ваш отзыв опубликован и виден покупателям
                </div>
              )}
              <div className="mt-3 space-y-2">
                {reviews.map((r) => (
                  <div key={r.id} className="card p-4">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-[12px]">
                        {r.author.slice(0, 1)}
                      </span>
                      <div className="flex-1">
                        <div className="text-[13px] font-bold">{r.author}</div>
                        <div className="text-[11px] text-ink-3">{r.date}</div>
                      </div>
                      <Stars value={r.rating} size={12} />
                    </div>
                    <p className="mt-2 text-[13px] text-ink-2">{r.text}</p>
                    <div className="mt-2 text-[11px] text-ink-3">Товар: {listing.appName} · {listing.categoryName}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "seller" && (
            <div className="py-4">
              <Link href={`/profile/${seller.slug}/products`} className="card p-4 flex items-center gap-3 hover-lift">
                <span className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-[20px]" style={{ background: `linear-gradient(145deg, ${seller.color[0]}, ${seller.color[1]})` }}>{seller.glyph}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-[15px] flex items-center gap-1">{seller.name} {seller.verified && <Icon name="verified" size={15} className="text-brand-500" />}</div>
                  <div className="flex items-center gap-2 mt-0.5 text-[12px] text-ink-2">
                    <Stars value={seller.rating} size={11} /> {seller.rating.toFixed(1)} · {`${formatNumber(seller.reviews)} ${plural(seller.reviews, ["отзыв", "отзыва", "отзывов"])}`}
                  </div>
                </div>
                <Icon name="chevron-right" size={18} className="text-ink-3" />
              </Link>
              <p className="mt-3 text-[13px] text-ink-2 leading-relaxed">{seller.description}</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { l: "На площадке", v: `с ${seller.since}` },
                  { l: "Продано", v: formatNumber(seller.sales) },
                  { l: "Статус", v: seller.online ? "Онлайн" : "Оффлайн" },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl bg-soft p-3">
                    <div className="text-[10.5px] text-ink-3 font-semibold uppercase">{s.l}</div>
                    <div className="text-[13px] font-bold mt-0.5">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Buy box */}
        <aside className="lg:sticky lg:top-[86px]">
          <div className="card p-4">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-bold">Способ получения</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className={`rounded-xl border p-2.5 text-[12px] ${listing.delivery === "auto" ? "border-brand-500 bg-brand-50/50" : "border-line"}`}>
                <div className="font-bold flex items-center gap-1"><Icon name="bolt" size={13} className="text-warn" /> Автовыдача</div>
                <div className="text-ink-3 text-[11px] mt-0.5">моментально</div>
              </div>
              <div className={`rounded-xl border p-2.5 text-[12px] ${listing.delivery === "manual" ? "border-brand-500 bg-brand-50/50" : "border-line"}`}>
                <div className="font-bold flex items-center gap-1"><Icon name="chat" size={13} className="text-brand-600" /> Вручную</div>
                <div className="text-ink-3 text-[11px] mt-0.5">до 30 минут</div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-soft px-3 py-2">
              <div>
                <div className="text-[10.5px] font-bold uppercase text-ink-3">Количество</div>
                <div className="text-[11px] text-ink-2">в наличии {listing.quantity} шт.</div>
              </div>
              <div className="flex items-center gap-1 bg-white rounded-lg border border-line">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-8 h-8 flex items-center justify-center hover:bg-soft rounded-l-lg"><Icon name="minus" size={14} /></button>
                <span className="w-7 text-center text-[13px] font-bold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(listing.quantity, q + 1))} className="w-8 h-8 flex items-center justify-center hover:bg-soft rounded-r-lg"><Icon name="plus" size={14} /></button>
              </div>
            </div>

            <div className="mt-2 flex gap-2">
              <input
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="Промокод"
                className="h-9 flex-1 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400"
              />
              <button
                onClick={() => {
                  const found = findPromo(promo);
                  if (!found) return pushToast("Промокод не найден", "err");
                  if (subtotal < found.min) return pushToast(`Промокод действует от ${formatPrice(found.min)}`, "err");
                  setPromoOk(true);
                  pushToast(`Промокод ${found.code}: ${found.note}`);
                }}
                className="btn btn-outline h-9 px-3 text-[12px]"
              >
                ОК
              </button>
            </div>
            {promoOk && discount > 0 && (
              <div className="mt-1.5 flex items-center justify-between text-[11.5px] font-semibold text-good">
                <span>Промокод {promo.toUpperCase()}: −{formatPrice(discount)}</span>
                <button onClick={() => { setPromoOk(false); setPromo(""); }} className="text-ink-3">убрать</button>
              </div>
            )}

            <label className="mt-2.5 flex items-center gap-2 text-[12px] font-medium cursor-pointer">
              <input type="checkbox" checked={useBonus} onChange={(e) => setUseBonus(e.target.checked)} className="accent-brand-500 w-4 h-4" />
              Списать бонусные ₽ (−{formatPrice(Math.round(listing.price * qty * 0.1))})
            </label>

            <div className="mt-3 border-t border-line" />
            <div className="mt-3 flex items-end justify-between">
              <div>
                <div className="text-[11px] text-ink-3">Итого</div>
                <div className="font-extrabold text-[24px] leading-none">{formatPrice(total)}</div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">
                  <span className="w-4 h-4 rounded-full bg-brand-50 flex items-center justify-center"><Icon name="token" size={10} /></span>
                  +{tokens} токенов
                </div>
                <div className="text-[10.5px] text-ink-3 mt-0.5">за покупку</div>
              </div>
            </div>

            <button onClick={buy} className="btn btn-primary w-full h-11 mt-3 text-[14px]">
              Купить сейчас
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button onClick={() => addToCart(listing.slug, qty)} className="btn btn-ghost h-10 text-[12.5px]">
                <Icon name="cards" size={15} /> В корзину
              </button>
              <button onClick={() => toggleFavorite(listing.slug)} className="btn btn-ghost h-10 text-[12.5px]">
                <Icon name={isFavorite(listing.slug) ? "heart-filled" : "heart"} size={15} className={isFavorite(listing.slug) ? "text-bad" : ""} />
                {isFavorite(listing.slug) ? "В избранном" : "В избранное"}
              </button>
            </div>

            <div className="mt-3">
              <select value={payment} onChange={(e) => setPayment(e.target.value)} className="w-full h-10 rounded-lg border border-line px-2.5 text-[12.5px] font-medium outline-none">
                {PAYMENTS.map((p) => <option key={p.id} value={p.id}>{p.label} — {p.hint}</option>)}
              </select>
            </div>

            <div className="mt-3 rounded-xl bg-soft p-3 space-y-1.5">
              {["Безопасная оплата", "Возврат средств, если вы не получили товар", "Возврат средств, если товар не соответствует описанию", "Чат с продавцом после покупки"].map((t) => (
                <div key={t} className="flex items-start gap-1.5 text-[11.5px] text-ink-2">
                  <Icon name="check" size={13} className="text-good mt-0.5 shrink-0" /> {t}
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-3">
              <Icon name="eye" size={14} /> Сейчас смотрят {18 + (listing.reviews % 40)} человек
            </div>

            <div className="mt-3 rounded-xl border border-line p-3">
              <div className="text-[12.5px] font-bold">Задать вопрос продавцу</div>
              <div className="mt-2 flex gap-1.5">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Товар в наличии? Как быстро выдача?"
                  className="h-9 flex-1 rounded-lg border border-line px-2.5 text-[12px] outline-none focus:border-brand-400"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      askQuestion(listing.slug, question);
                      setQuestion("");
                    }
                  }}
                />
                <button
                  onClick={() => {
                    askQuestion(listing.slug, question);
                    setQuestion("");
                  }}
                  className="btn btn-light-blue h-9 px-3 text-[12px]"
                >
                  Спросить
                </button>
              </div>
              {questions.slice(0, 2).map((q) => (
                <div key={q.id} className="mt-2 rounded-lg bg-soft p-2 text-[11.5px]">
                  <div className="font-semibold">— {q.text}</div>
                  {q.answer ? (
                    <div className="mt-1 text-ink-2"><b className="text-ink">{listing.sellerSlug}:</b> {q.answer}</div>
                  ) : (
                    <div className="mt-1 text-ink-3">Продавец печатает ответ…</div>
                  )}
                </div>
              ))}
              <div className="mt-2 flex items-center justify-between text-[11px]">
                <button
                  onClick={() => {
                    sendSellerMessage(listing.sellerSlug, question || "Здравствуйте! Расскажите подробнее о товаре.");
                    pushToast("Сообщение отправлено продавцу — ответ придёт в чаты");
                    setQuestion("");
                  }}
                  className="font-semibold text-ink-2 hover:text-brand-600"
                >
                  Написать продавцу в чат
                </button>
                <button onClick={() => setReportOpen((v) => !v)} className="font-semibold text-ink-3 hover:text-bad">
                  Пожаловаться
                </button>
              </div>
              {reportOpen && (
                <div className="mt-2 space-y-1.5">
                  {["Товар не соответствует описанию", "Подозрение на мошенничество", "Запрещённый товар", "Другое"].map((r) => (
                    <button
                      key={r}
                      onClick={async () => {
                        // жалоба уходит в модерацию на сервере; локальная запись — для истории в кабинете
                        const res = await api.report({ target: `listing:${listing.slug}`, kind: "listing", reason: r });
                        if (!res.ok) return pushToast(res.error, "err");
                        reportListing(listing.slug, r);
                        pushToast(`Жалоба отправлена в модерацию · №${res.data.ticket.slice(-6)}`);
                        setReportOpen(false);
                      }}
                      className="block w-full rounded-lg border border-line px-2 py-1.5 text-left text-[11.5px] hover:bg-soft"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button onClick={() => toggleFollow(seller.slug)} className="btn btn-ghost h-10 text-[12.5px]">
              <Icon name={state.followed.includes(seller.slug) ? "check" : "user"} size={15} />
              {state.followed.includes(seller.slug) ? "Вы подписаны" : "Подписаться"}
            </button>
            <button onClick={() => toggleCompare(listing.slug)} className="btn btn-ghost h-10 text-[12.5px]">
              <Icon name={state.compare.includes(listing.slug) ? "check" : "grid"} size={15} />
              {state.compare.includes(listing.slug) ? "В сравнении" : "Сравнить"}
            </button>
          </div>

          <Link href={`/profile/${seller.slug}/products`} className="card p-3 mt-3 flex items-center gap-2.5 hover-lift">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: `linear-gradient(145deg, ${seller.color[0]}, ${seller.color[1]})` }}>{seller.glyph}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] font-bold flex items-center gap-1 truncate">{seller.name} {seller.verified && <Icon name="verified" size={13} className="text-brand-500" />}</div>
              <div className="text-[11px] text-ink-2 flex items-center gap-1"><Stars value={seller.rating} size={10} /> {`${formatNumber(seller.reviews)} ${plural(seller.reviews, ["отзыв", "отзыва", "отзывов"])}`}</div>
            </div>
            <Icon name="chevron-right" size={16} className="text-ink-3" />
          </Link>
        </aside>
      </div>

      {/* Sticky purchase bar on mobile */}
      <div className="fixed bottom-[calc(60px+env(safe-area-inset-bottom))] left-0 right-0 z-30 border-t border-line bg-white/97 px-3 py-2 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 shrink-0">
            <div className="text-[10px] uppercase font-bold text-ink-3">Цена</div>
            <div className="text-[17px] font-extrabold leading-none">{formatPrice(total)}</div>
          </div>
          <button
            onClick={() => toggleFavorite(listing.slug)}
            aria-label="В избранное"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line ${isFavorite(listing.slug) ? "text-bad" : "text-ink-2"}`}
          >
            <Icon name={isFavorite(listing.slug) ? "heart-filled" : "heart"} size={18} />
          </button>
          <button onClick={() => addToCart(listing.slug, qty)} className="btn btn-ghost h-10 shrink-0 px-3 text-[12.5px]">
            <Icon name="cards" size={16} />
          </button>
          <button onClick={buy} className="btn btn-primary h-10 flex-1 text-[13.5px]">Купить сейчас</button>
        </div>
      </div>

      <section className="mt-10 pb-16 lg:pb-0">
        <h2 className="font-extrabold text-[19px] mb-3">Похожие товары</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4">
          {related.slice(0, 8).map((r) => <ListingCard key={r.slug} listing={r} />)}
        </div>
      </section>
    </div>
  );
}
