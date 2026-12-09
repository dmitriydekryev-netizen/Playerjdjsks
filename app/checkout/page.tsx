"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { findPromo, promoDiscount, useStore } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { Icon } from "@/lib/icons";
import { ProductImage } from "@/components/ListingCard";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";

const METHODS = [
  { id: "sbp", label: "СБП", sub: "Без комиссии", icon: "bolt" as const },
  { id: "card", label: "Банковская карта", sub: "Visa, Mastercard, МИР", icon: "cards" as const },
  { id: "wallet", label: "Баланс Playerok", sub: "Мгновенно", icon: "wallet" as const },
  { id: "crypto", label: "Криптовалюта", sub: "USDT, TON, BTC", icon: "token" as const },
];

export default function CheckoutPage() {
  const { ready, cartListings, cartTotal, placeOrder, state, pushToast, payFromBalance, applyPromo, clearPromo } = useStore();
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("sbp");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<{ number: string; total: number } | null>(null);
  const [email, setEmail] = useState(state.user?.email ?? "");
  const [promo, setPromo] = useState("");
  const [address, setAddress] = useState("");
  const [card, setCard] = useState({ number: "", exp: "", cvc: "" });
  const [useTokens, setUseTokens] = useState(false);
  const [promoError, setPromoError] = useState("");
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (state.user?.email) setEmail(state.user.email);
  }, [state.user]);

  const appliedPromo = state.promo ? findPromo(state.promo) : undefined;
  const discount = promoDiscount(state.promo, cartTotal);
  const tokenDiscount = useTokens ? Math.min(state.user?.tokens ?? 0, Math.round(cartTotal * 0.1)) : 0;
  const total = Math.max(1, cartTotal - discount - tokenDiscount);

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  if (done) {
    return (
      <div className="container-page py-12 max-w-[720px]">
        <div className="card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E8F7EE] text-good mx-auto flex items-center justify-center">
            <Icon name="check" size={30} />
          </div>
          <h1 className="mt-4 font-extrabold text-[24px]">Заказ оформлен!</h1>
          <p className="mt-1 text-[14px] text-ink-2">
            Заказ <b>{done.number}</b> на сумму <b>{formatPrice(done.total)}</b> оплачен. Средства защищены гарантией Playerok.
          </p>
          <div className="mt-5 rounded-2xl bg-soft p-4 text-left">
            <div className="font-bold text-[13px] mb-2">Что дальше?</div>
            <ol className="space-y-1.5 text-[12.5px] text-ink-2 list-decimal pl-4">
              <li>Продавец получил уведомление и приступает к выдаче.</li>
              <li>Общайтесь в чате заказа — там же появится товар.</li>
              <li>Подтвердите получение, чтобы продавец получил оплату.</li>
            </ol>
          </div>
          <div className="mt-5 flex flex-col sm:flex-row gap-2 justify-center">
            <Link href="/orders" className="btn btn-primary h-11 px-5 text-[14px]">Перейти к заказу</Link>
            <Link href="/chats" className="btn btn-ghost h-11 px-5 text-[14px]">Открыть чат с продавцом</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartListings.length === 0) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="font-extrabold text-[22px]">Корзина пуста</h1>
        <p className="text-[13px] text-ink-2 mt-1">Добавьте товары перед оформлением заказа.</p>
        <Link href="/catalog" className="btn btn-primary h-11 px-6 mt-4 text-[14px] inline-flex">В каталог</Link>
      </div>
    );
  }

  const pay = async () => {
    if (!email.trim()) {
      pushToast("Укажите e-mail для чека и связи", "err");
      return;
    }
    if (method === "wallet" && (state.user?.balance ?? 0) < total) {
      pushToast("Недостаточно средств на балансе — пополните кошелёк", "err");
      return;
    }
    if (method === "card") {
      const digits = card.number.replace(/\D/g, "");
      if (digits.length < 16 || !/^\d{2}\/\d{2}$/.test(card.exp) || card.cvc.length < 3) {
        pushToast("Проверьте данные карты: номер, срок MM/YY и CVC", "err");
        return;
      }
    }
    if (useTokens && !state.user) {
      pushToast("Войдите, чтобы списать токены", "err");
      return;
    }
    if (!session.serverUser) {
      pushToast("Войдите, чтобы оформить заказ — деньги защищены гарантом", "err");
      router.push("/auth");
      return;
    }
    setProcessing(true);
    const methodLabel = METHODS.find((m) => m.id === method)?.label ?? "СБП";
    // Оформляем каждый товар через серверный эскроу: остатки, баланс, идемпотентность.
    const batch = `${Date.now()}-${session.serverUser.id}`;
    const created: string[] = [];
    for (const [i, c] of cartListings.entries()) {
      const res = await api.createOrder({
        slug: c.listing.slug,
        qty: c.qty,
        method: methodLabel,
        idempotencyKey: `cart:${batch}:${i}`,
      });
      if (!res.ok) {
        setProcessing(false);
        pushToast(`${c.listing.title}: ${res.error}`, "err");
        return;
      }
      created.push(res.data.order.id);
    }
    if (created.length === 0) {
      setProcessing(false);
      pushToast("Не удалось создать заказ", "err");
      return;
    }
    if (method === "wallet") payFromBalance(total, "Оплата заказа");
    const order = placeOrder(
      cartListings.map((c) => ({ slug: c.listing.slug, qty: c.qty })),
      methodLabel,
      discount + tokenDiscount
    );
    await session.refresh();
    setProcessing(false);
    setDone({ number: order?.number ?? created[0], total: order?.total ?? total });
  };

  return (
    <div className="container-page pt-5">
      <div className="flex items-center gap-2 text-[12px] text-ink-3">
        <Link href="/cart" className="hover:text-brand-600">Корзина</Link>
        <Icon name="chevron-right" size={12} />
        <span className="text-ink-2">Оформление заказа</span>
      </div>
      <h1 className="font-extrabold text-[26px] tracking-[-.02em] mt-1">Оформление заказа</h1>

      <div className="grid lg:grid-cols-[1fr_400px] gap-6 mt-4 items-start">
        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-500 text-white text-[12px] font-bold flex items-center justify-center">1</span>
              <span className="font-bold text-[15px]">Контактные данные</span>
            </div>
            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              <Field label="E-mail для чека" value={email} onChange={setEmail} placeholder="you@example.com" />
              <Field label="Игровой ник / ID (для выдачи)" value={address} onChange={setAddress} placeholder="nickname или 123456789" />
            </div>
            <p className="mt-2 text-[11.5px] text-ink-3">Сюда придёт чек и ссылка на заказ. Данные не передаются продавцу.</p>
          </div>

          <div className="card p-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-500 text-white text-[12px] font-bold flex items-center justify-center">2</span>
              <span className="font-bold text-[15px]">Способ оплаты</span>
            </div>
            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${method === m.id ? "border-brand-500 bg-brand-50/50" : "border-line hover:bg-soft"}`}
                >
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${method === m.id ? "bg-brand-500 text-white" : "bg-soft text-ink-2"}`}>
                    <Icon name={m.icon} size={15} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[13px] font-bold">{m.label}</span>
                    <span className="block text-[11px] text-ink-3">{m.sub}</span>
                  </span>
                  <span className={`w-4 h-4 rounded-full border-2 ${method === m.id ? "border-brand-500 bg-brand-500" : "border-line"}`} />
                </button>
              ))}
            </div>
            {method === "card" && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Field
                  label="Номер карты"
                  value={card.number}
                  onChange={(v) => setCard((c) => ({ ...c, number: v.replace(/[^\d ]/g, "").slice(0, 19) }))}
                  placeholder="0000 0000 0000 0000"
                  wide
                />
                <Field
                  label="Срок"
                  value={card.exp}
                  onChange={(v) => {
                    const d = v.replace(/\D/g, "").slice(0, 4);
                    setCard((c) => ({ ...c, exp: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d }));
                  }}
                  placeholder="MM/YY"
                />
                <Field label="CVC" value={card.cvc} onChange={(v) => setCard((c) => ({ ...c, cvc: v.replace(/\D/g, "").slice(0, 4) }))} placeholder="•••" />
              </div>
            )}
            {method === "wallet" && (
              <div className="mt-3 rounded-xl bg-soft p-3 text-[12px] text-ink-2">
                Доступно на балансе: <b className="text-ink">{formatPrice(state.user?.balance ?? 0)}</b>
                {state.user && state.user.balance >= total ? " — достаточно для оплаты" : " — пополните кошелёк"}
              </div>
            )}
            <div className="mt-3 flex items-center gap-1.5 text-[11.5px] text-ink-2">
              <Icon name="lock" size={13} className="text-good" /> Платёж защищён по стандарту PCI DSS 3.2
            </div>
          </div>

          <div className="card p-4">
            <div className="font-bold text-[15px] mb-2">Товары ({cartListings.length})</div>
            <div className="divide-y divide-line">
              {cartListings.map(({ listing, qty }) => (
                <div key={listing.slug} className="py-2.5 flex items-center gap-3">
                  <div className="w-12 shrink-0"><ProductImage listing={listing} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-semibold line-clamp-1">{listing.title}</div>
                    <div className="text-[11px] text-ink-3">{listing.appName} · {qty} шт · {listing.sellerSlug}</div>
                  </div>
                  <div className="text-[13px] font-bold">{formatPrice(listing.price * qty)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="card p-4 lg:sticky lg:top-[86px]">
          <div className="font-bold text-[15px]">К оплате</div>
          <div className="mt-3 space-y-1.5 text-[13px]">
            <div className="flex justify-between"><span className="text-ink-2">Товары</span><span className="font-semibold">{formatPrice(cartTotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink-2">Комиссия</span><span className="font-semibold text-good">0 ₽</span></div>
            {discount > 0 && (
              <div className="flex justify-between">
                <span className="text-ink-2">Промокод {appliedPromo?.code}</span>
                <span className="font-semibold text-good">−{formatPrice(discount)}</span>
              </div>
            )}
            {tokenDiscount > 0 && (
              <div className="flex justify-between"><span className="text-ink-2">Токены</span><span className="font-semibold text-good">−{formatPrice(tokenDiscount)}</span></div>
            )}
          </div>
          {state.promo ? (
            <div className="mt-3 flex items-center justify-between rounded-lg bg-[#E8F7EE] px-2.5 py-2 text-[11.5px] font-semibold text-good">
              <span>Промокод {state.promo} · {appliedPromo?.note}</span>
              <button onClick={() => { setPromo(""); setPromoError(""); clearPromo(); }} className="text-ink-3" aria-label="Отменить промокод">✕</button>
            </div>
          ) : (
            <div className="flex gap-2 mt-3">
              <input
                value={promo}
                onChange={(e) => { setPromo(e.target.value.toUpperCase()); setPromoError(""); }}
                placeholder="Промокод"
                className="h-9 flex-1 rounded-lg border border-line px-2.5 text-[12.5px] uppercase outline-none focus:border-brand-400"
              />
              <button
                onClick={async () => {
                  // серверная проверка лимитов и срока действия промокода
                  const server = await api.validatePromo(promo, cartTotal);
                  if (server.ok) {
                    setPromoError("");
                    applyPromo(server.data.code);
                    return;
                  }
                  const found = findPromo(promo);
                  if (!found) { setPromoError(server.error); return; }
                  if (cartTotal < found.min) { setPromoError(`Действует от ${formatPrice(found.min)}`); return; }
                  setPromoError("");
                  applyPromo(promo);
                }}
                className="btn btn-outline h-9 px-3 text-[12px]"
              >
                ОК
              </button>
            </div>
          )}
          {promoError && <div className="mt-1.5 text-[11.5px] font-semibold text-bad">{promoError}</div>}
          <div className="mt-2 text-[11px] text-ink-3">
            Популярные: {["PLAYEROK", "WELCOME", "GAMEON"].map((c) => (
              <button key={c} onClick={() => { setPromo(c); setPromoError(""); }} className="text-brand-600 font-semibold mr-1.5">{c}</button>
            ))}
          </div>
          {state.user && state.user.tokens > 0 && (
            <label className="mt-2.5 flex items-center gap-2 text-[12px] font-medium cursor-pointer">
              <input type="checkbox" checked={useTokens} onChange={(e) => setUseTokens(e.target.checked)} className="accent-brand-500 w-4 h-4" />
              Списать токены (−{formatPrice(Math.min(state.user.tokens, Math.round(cartTotal * 0.1)))})
            </label>
          )}
          <div className="border-t border-line mt-3 pt-3 flex items-center justify-between">
            <span className="font-bold text-[13px]">Итого</span>
            <span className="font-extrabold text-[24px]">{formatPrice(total)}</span>
          </div>
          <button onClick={() => void pay()} disabled={processing} className="btn btn-primary w-full h-12 mt-3 text-[15px] disabled:opacity-70">
            {processing ? "Обрабатываем платёж…" : `Оплатить ${formatPrice(total)}`}
          </button>
          <p className="mt-2 text-[11px] text-ink-3 leading-relaxed">
            Нажимая «Оплатить», вы принимаете <Link href="/terms-of-sale" className="text-brand-600">условия продажи</Link> и <Link href="/agreement" className="text-brand-600">пользовательское соглашение</Link>.
          </p>
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {["МИР", "VISA", "MC", "СБП"].map((p) => (
              <span key={p} className="h-8 rounded-md bg-soft text-[10px] font-extrabold text-ink-2 flex items-center justify-center">{p}</span>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, wide }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "col-span-2" : ""}`}>
      <span className="block text-[11px] font-semibold text-ink-3 uppercase tracking-wide mb-1">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
      />
    </label>
  );
}
