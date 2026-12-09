"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { APP_BY_SLUG, LISTING_BY_SLUG, formatPrice, listingHref, SELLER_BY_SLUG } from "@/lib/catalog";
import { BrandMark, Icon, Stars } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { api } from "@/lib/api";
import { ProductImage } from "./ListingCard";

/**
 * Quick-buy sheet, mirrors the real Playerok buy modal:
 * method of receipt, quantity/variant, region, total with platform tokens,
 * "Купить" and "Гарантия Playerok" blocks. Works from any listing card.
 */
export function BuySheet({ slug, children }: { slug: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className="contents"
        aria-haspopup="dialog"
      >
        {children}
      </button>
      {open && <Sheet slug={slug} onClose={() => setOpen(false)} />}
    </>
  );
}

function Sheet({ slug, onClose }: { slug: string; onClose: () => void }) {
  const { addToCart, placeOrder, state, pushToast } = useStore();
  const session = useSession();
  const listing = useListing(slug);
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState(0);
  const [region, setRegion] = useState(0);
  const [nick, setNick] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (!listing) return null;
  const app = APP_BY_SLUG[listing.appSlug];
  const seller = SELLER_BY_SLUG[listing.sellerSlug];
  const price = state.sellerPrices[listing.slug] ?? listing.price;
  const total = price * qty;
  const tokens = Math.round(total * 0.04);
  const variants = app?.quantities?.length ? app.quantities : [listing.attributes.find((a) => /количеств/i.test(a.label))?.value ?? app?.unit ?? "1 шт."];
  const regions = listing.region === "Любой регион" ? ["Global", "RU", "EU"] : [listing.region, "Global"];

  /**
   * Покупка проходит через сервер: проверка остатков, баланса, идемпотентности
   * и удержание средств в эскроу. Локальный заказ создаётся только после успеха.
   */
  const buy = async () => {
    setServerError(null);
    if (listing.delivery === "manual" && !nick.trim()) {
      pushToast("Укажите игровой ник или ID для выдачи", "err");
      return;
    }
    if (!session.serverUser) {
      pushToast("Войдите, чтобы оформить заказ", "err");
      return;
    }
    const methodLabel = method === 0 ? "СБП" : method === 1 ? "Банковская карта" : "Баланс Playerok";
    setBusy(true);
    const res = await api.createOrder({
      slug: listing.slug,
      qty,
      method: methodLabel,
      idempotencyKey: `${listing.slug}:${qty}:${session.serverUser.id}:${Math.floor(Date.now() / 60000)}`,
    });
    setBusy(false);
    if (!res.ok) {
      setServerError(res.error);
      pushToast(res.error, "err");
      return;
    }
    const order = placeOrder([{ slug: listing.slug, qty }], methodLabel);
    await session.refresh();
    setDone(order?.number ?? res.data.order.id);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={listing.title}>
      <button className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={onClose} aria-label="Закрыть" />
      <div className="relative w-full max-h-[92vh] overflow-y-auto rounded-t-[24px] bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:max-w-[620px] sm:rounded-[24px] fade-up">
        <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-white/97 px-4 py-3 backdrop-blur">
          <span className="text-[14px] font-extrabold">Покупка товара</span>
          <button onClick={onClose} className="ml-auto rounded-full p-1.5 text-ink-2 hover:bg-soft" aria-label="Закрыть">
            <Icon name="close" size={18} />
          </button>
        </div>

        {done ? (
          <div className="p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F7EE] text-good">
              <Icon name="check" size={26} />
            </div>
            <div className="mt-2 text-[17px] font-extrabold">Заказ {done} создан</div>
            <p className="mt-1 text-[12.5px] text-ink-2">
              Продавец получил уведомление. Деньги заморожены на счёте Playerok до подтверждения получения.
            </p>
            <div className="mt-4 flex gap-2">
              <Link href="/orders" className="btn btn-primary h-11 flex-1 text-[13px]">Открыть заказ</Link>
              <Link href="/chats" className="btn btn-outline h-11 flex-1 text-[13px]">Чат с продавцом</Link>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <div className="flex gap-3">
              <div className="w-[92px] shrink-0">
                <ProductImage listing={listing} />
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold leading-snug line-clamp-2">{listing.title}</div>
                <Link href={`/profile/${listing.sellerSlug}/products`} className="mt-1 flex items-center gap-1 text-[11.5px] text-ink-3">
                  {seller?.name ?? listing.sellerSlug}
                  <Stars value={seller?.rating ?? listing.rating} size={9} />
                  {seller?.verified && <Icon name="verified" size={12} className="text-brand-500" />}
                </Link>
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-soft p-2.5 text-[11.5px] text-ink-2">
              <span className="font-bold text-ink">Способ получения · </span>
              {listing.delivery === "auto" ? "Автовыдача Playerok — товар придёт сразу после оплаты" : "Ручная выдача — продавец выдаст в чате заказа"}
            </div>

            <div className="mt-3">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">Количество / вариант</div>
              <div className="flex flex-wrap gap-1.5">
                {variants.slice(0, 8).map((v, i) => (
                  <button
                    key={v}
                    onClick={() => setQty(i + 1)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition ${qty === i + 1 ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line hover:bg-soft"}`}
                  >
                    {v}
                  </button>
                ))}
                <label className="flex items-center gap-1 rounded-lg border border-line px-2 text-[11.5px]">
                  <span className="text-ink-3">шт.</span>
                  <input
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Math.min(99, Number(e.target.value.replace(/\D/g, "")) || 1)))}
                    inputMode="numeric"
                    className="w-9 bg-transparent py-1.5 text-center font-bold outline-none"
                    aria-label="Количество"
                  />
                </label>
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">Регион</div>
              <div className="flex gap-1.5">
                {regions.map((r, i) => (
                  <button
                    key={r}
                    onClick={() => setRegion(i)}
                    className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold ${region === i ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line hover:bg-soft"}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {listing.delivery === "manual" && (
              <label className="mt-3 block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-ink-3">Игровой ник / ID</span>
                <input
                  value={nick}
                  onChange={(e) => setNick(e.target.value)}
                  placeholder="Например: @username"
                  className="w-full rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand-400"
                />
              </label>
            )}

            <div className="mt-3">
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">Оплата</div>
              <div className="grid grid-cols-3 gap-1.5">
                {["СБП", "Карта", "Баланс"].map((m, i) => (
                  <button
                    key={m}
                    onClick={() => setMethod(i)}
                    className={`rounded-lg border px-2 py-2 text-[11.5px] font-semibold ${method === i ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line hover:bg-soft"}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-soft px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-brand-600">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-50"><Icon name="token" size={11} /></span>+{tokens} токенов
              </div>
              <div className="text-right">
                <div className="text-[10.5px] uppercase font-bold text-ink-3">К оплате</div>
                <div className="text-[19px] font-extrabold leading-none">{formatPrice(total)}</div>
              </div>
            </div>

            {serverError && (
              <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[11.5px] text-red-700">
                {serverError}
                <Link href="/wallet" onClick={onClose} className="ml-1 font-bold underline">Пополнить</Link>
              </div>
            )}
            {!session.serverUser && (
              <div className="mt-3 rounded-lg bg-soft px-3 py-2 text-[11.5px] text-ink-2">
                Для покупки нужен аккаунт:{" "}
                <Link href="/auth" onClick={onClose} className="font-bold text-brand-600 underline">войти</Link>.
              </div>
            )}
            <button onClick={() => void buy()} disabled={busy} className="btn btn-primary mt-3 h-12 w-full text-[14px] disabled:opacity-60">
              {busy ? "Оформляем заказ…" : <>Купить за {formatPrice(total)}</>}
            </button>
            <div className="mt-2 flex items-center justify-center gap-3 text-[10.5px] text-ink-3">
              <span className="inline-flex items-center gap-1"><Icon name="shield" size={12} className="text-good" /> Гарантия Playerok</span>
              <span className="inline-flex items-center gap-1"><Icon name="refresh" size={12} className="text-brand-600" /> Возврат при проблемах</span>
            </div>
            <Link href={listingHref(listing)} className="mt-2 block text-center text-[11.5px] font-semibold text-ink-2 hover:text-brand-600">
              Все детали объявления
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function useListing(slug: string) {
  const { state } = useStore();
  const base = LISTING_BY_SLUG[slug];
  if (!base) return undefined;
  const price = state.sellerPrices[slug];
  return price ? { ...base, price } : base;
}
