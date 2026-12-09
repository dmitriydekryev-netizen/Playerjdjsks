"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { findPromo, promoDiscount, useStore } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { Icon } from "@/lib/icons";
import { ProductImage } from "@/components/ListingCard";

export default function CartPage() {
  const { ready, cartListings, cartTotal, setQty, removeFromCart, state, applyPromo, clearPromo, pushToast } = useStore();
  const [promo, setPromo] = useState("");
  const [promoError, setPromoError] = useState("");
  const maxBonus = Math.round(cartTotal * 0.1);
  const [bonus, setBonus] = useState(0);

  useEffect(() => {
    if (!ready) return;
    setBonus(maxBonus);
  }, [maxBonus, ready]);

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  if (cartListings.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <div className="w-20 h-20 rounded-3xl bg-soft mx-auto flex items-center justify-center text-ink-3">
          <Icon name="cards" size={34} />
        </div>
        <h1 className="mt-4 font-extrabold text-[24px]">Корзина пуста</h1>
        <p className="mt-1 text-[14px] text-ink-2">Добавьте товары из каталога, чтобы оформить заказ.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link href="/catalog" className="btn btn-primary inline-flex h-11 px-6 text-[14px]">Перейти в каталог</Link>
          <Link href="/favorites" className="btn btn-outline inline-flex h-11 px-5 text-[14px]">Избранное</Link>
        </div>
        <div className="mx-auto mt-6 grid max-w-[640px] gap-2 text-left sm:grid-cols-3">
          {[
            { i: "shield" as const, t: "Гарантия сделки", d: "Деньги у площадки до получения" },
            { i: "bolt" as const, t: "Автовыдача", d: "Товар приходит сразу" },
            { i: "refresh" as const, t: "Возврат", d: "Если товар не пришёл" },
          ].map((x) => (
            <div key={x.t} className="card p-3">
              <Icon name={x.i} size={18} className="text-brand-600" />
              <div className="mt-1.5 text-[12.5px] font-bold">{x.t}</div>
              <div className="text-[11.5px] text-ink-3">{x.d}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const discount = promoDiscount(state.promo, cartTotal);
  const total = Math.max(1, cartTotal - bonus - discount);
  const commission = 0;
  const tokens = Math.round(total * 0.04);

  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Корзина</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">{`${cartListings.length} ${cartListings.length === 1 ? "товар" : cartListings.length < 5 ? "товара" : "товаров"} · деньги защищены Playerok`}</p>

      <div className="grid lg:grid-cols-[1fr_380px] gap-6 mt-4 items-start">
        <div className="card divide-y divide-line">
          {cartListings.map(({ listing, qty }) => (
            <div key={listing.slug} className="p-3 sm:p-4 flex gap-3">
              <Link href={`/products/${listing.slug}`} className="w-20 sm:w-24 shrink-0">
                <ProductImage listing={listing} className="w-full" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${listing.slug}`} className="text-[13.5px] font-semibold line-clamp-2 hover:text-brand-600">
                  {listing.title}
                </Link>
                <div className="text-[11.5px] text-ink-3 mt-1">
                  {listing.appName} · продавец {listing.sellerSlug} {listing.delivery === "auto" && "· автовыдача"}
                </div>
                <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
                  <div className="flex items-center gap-1 bg-soft rounded-lg">
                    <button onClick={() => setQty(listing.slug, qty - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-line rounded-l-lg"><Icon name="minus" size={13} /></button>
                    <span className="w-7 text-center text-[13px] font-bold">{qty}</span>
                    <button onClick={() => setQty(listing.slug, qty + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-line rounded-r-lg"><Icon name="plus" size={13} /></button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-extrabold text-[15px]">{formatPrice(listing.price * qty)}</div>
                      {listing.oldPrice && <div className="text-[11px] text-ink-3 line-through">{formatPrice(listing.oldPrice * qty)}</div>}
                    </div>
                    <button onClick={() => removeFromCart(listing.slug)} className="text-ink-3 hover:text-bad p-1" aria-label="Удалить">
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="card p-4 lg:sticky lg:top-[86px]">
          <div className="font-bold text-[15px]">Итого</div>
          <div className="mt-3 space-y-1.5 text-[13px]">
            <Row l={`Товары (${cartListings.length})`} v={formatPrice(cartTotal)} />
            <Row l="Комиссия площадки" v="0 ₽" good />
            {bonus > 0 && <Row l="Бонусные ₽" v={`−${formatPrice(bonus)}`} good />}
            {discount > 0 && <Row l={`Промокод ${state.promo}`} v={`−${formatPrice(discount)}`} good />}
          </div>
          <div className="flex gap-2 mt-3">
            <input
              value={promo}
              onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoError(""); }}
              placeholder="Промокод"
              className="h-9 flex-1 rounded-lg border border-line px-2.5 text-[12.5px] uppercase outline-none focus:border-brand-400"
            />
            <button
              onClick={() => {
                const found = findPromo(promo);
                if (!found) { setPromoError("Промокод не найден"); return; }
                if (cartTotal < found.min) { setPromoError(`Действует от ${formatPrice(found.min)}`); return; }
                applyPromo(promo);
                setPromoError("");
              }}
              className="btn btn-outline h-9 px-3 text-[12px]"
            >
              Применить
            </button>
          </div>
          {promoError && <div className="mt-1.5 text-[11.5px] font-semibold text-bad">{promoError}</div>}
          {discount > 0 && (
            <div className="mt-1.5 flex items-center justify-between text-[11.5px] font-semibold text-good">
              <span>Промокод применён</span>
              <button onClick={() => { setPromo(""); clearPromo(); pushToast("Промокод отменён", "info"); }} className="text-ink-3">убрать</button>
            </div>
          )}
          <div className="mt-1.5 text-[11px] text-ink-3">
            Попробуйте: {["PLAYEROK", "WELCOME", "GAMEON"].map((c) => (
              <button key={c} onClick={() => setPromo(c)} className="text-brand-600 font-semibold mr-1.5">{c}</button>
            ))}
          </div>
          <div className="flex items-center justify-between mt-3">
            <label className="text-[12px] text-ink-2 flex items-center gap-1.5">
              <input type="checkbox" checked={bonus > 0} onChange={(e) => setBonus(e.target.checked ? maxBonus : 0)} className="accent-brand-500 w-4 h-4" />
              Списать бонусы
            </label>
            <span className="text-[11px] text-ink-3">до {formatPrice(maxBonus)}</span>
          </div>
          <div className="border-t border-line mt-3 pt-3 flex items-end justify-between">
            <span className="text-[13px] font-bold">К оплате</span>
            <span className="font-extrabold text-[22px]">{formatPrice(total)}</span>
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">
            <span className="w-4 h-4 rounded-full bg-brand-50 flex items-center justify-center"><Icon name="token" size={10} /></span>
            +{tokens} токенов за покупку
          </div>
          <Link href="/checkout" className="btn btn-primary w-full h-11 mt-3 text-[14px]">Оформить заказ</Link>
          <div className="mt-2 text-[11px] text-ink-3 flex items-center gap-1">
            <Icon name="lock" size={12} /> Безопасная оплата · возврат при проблемах
          </div>
          <div className="mt-3 rounded-xl bg-soft p-3 text-[11.5px] text-ink-2">
            Ваш баланс: <b>{formatPrice(state.user?.balance ?? 0)}</b> · токенов: <b>{state.user?.tokens ?? 0}</b>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ l, v, good }: { l: string; v: string; good?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-ink-2">{l}</span>
      <span className={`font-semibold ${good ? "text-good" : ""}`}>{v}</span>
    </div>
  );
}
