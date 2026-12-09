"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { formatPrice, formatNumber } from "@/lib/catalog";
import { Icon } from "@/lib/icons";

const TX_TYPES = ["Пополнение", "Покупка", "Возврат", "Токены"];

export default function WalletPage() {
  const { ready, state, topUpBalance, addTokens, pushToast } = useStore();
  const [amount, setAmount] = useState(1000);
  const [tab, setTab] = useState<"balance" | "tokens">("balance");
  const [card, setCard] = useState("");

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;
  if (!state.user) {
    return (
      <div className="container-page py-16 text-center max-w-[520px]">
        <div className="card p-8">
          <div className="w-16 h-16 rounded-full bg-soft text-ink-3 flex items-center justify-center mx-auto"><Icon name="wallet" size={28} /></div>
          <h1 className="mt-3 font-extrabold text-[22px]">Кошелёк недоступен</h1>
          <p className="text-[13px] text-ink-2 mt-1">Войдите в аккаунт, чтобы пополнить баланс и копить токены.</p>
          <Link href="/auth" className="btn btn-primary h-11 px-6 mt-4 text-[14px] inline-flex">Войти</Link>
        </div>
      </div>
    );
  }

  const u = state.user;
  const transactions = [
    ...state.orders.map((o) => ({ title: `Заказ ${o.number}`, sub: new Date(o.createdAt).toLocaleString("ru-RU"), amount: -o.total, kind: "order" })),
    ...(u.balance > 0 ? [{ title: "Пополнение баланса", sub: "демо-пополнение", amount: u.balance, kind: "topup" }] : []),
  ];

  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Кошелёк</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">Баланс, токены и история операций</p>

      <div className="grid lg:grid-cols-[1fr_1fr] gap-3 mt-4">
        <div className="card p-5">
          <div className="flex gap-1.5">
            <button onClick={() => setTab("balance")} className={`chip ${tab === "balance" ? "chip-active" : ""}`}>Баланс</button>
            <button onClick={() => setTab("tokens")} className={`chip ${tab === "tokens" ? "chip-active" : ""}`}>Токены</button>
          </div>
          {tab === "balance" ? (
            <>
              <div className="mt-4 text-[11px] uppercase font-bold text-ink-3">Доступно</div>
              <div className="text-[34px] font-extrabold leading-tight">{formatPrice(u.balance)}</div>
              <div className="mt-3 flex gap-1.5 flex-wrap">
                {[500, 1000, 2000, 5000].map((n) => (
                  <button key={n} onClick={() => setAmount(n)} className={`chip !text-[12px] !py-1.5 !px-3 ${amount === n ? "chip-active" : ""}`}>+{formatNumber(n)}</button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                <input value={card} onChange={(e) => setCard(e.target.value)} placeholder="Номер карты или телефона" className="h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
                <button onClick={() => { topUpBalance(amount); setCard(""); }} className="btn btn-primary h-10 px-4 text-[13px]">Пополнить</button>
              </div>
              <div className="mt-2 text-[11px] text-ink-3 flex items-center gap-1"><Icon name="lock" size={12} /> Демо-режим: реальные списания не производятся</div>
            </>
          ) : (
            <>
              <div className="mt-4 text-[11px] uppercase font-bold text-ink-3">Ваши токены</div>
              <div className="text-[34px] font-extrabold leading-tight flex items-center gap-2">
                {formatNumber(u.tokens)}
                <span className="w-7 h-7 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name="token" size={16} /></span>
              </div>
              <div className="mt-2 text-[12px] text-ink-2">≈ {formatPrice(u.tokens)} при оплате заказов</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => { addTokens(100); pushToast("+100 токенов за ежедневный вход"); }} className="btn btn-ghost h-10 text-[12.5px]">Ежедневный бонус</button>
                <Link href="/giveaways" className="btn btn-primary h-10 text-[12.5px]">Розыгрыши</Link>
              </div>
              <div className="mt-3 rounded-xl bg-soft p-3 text-[11.5px] text-ink-2 leading-relaxed">
                Токены начисляются за покупки (4% от суммы), отзывы и ежедневный вход. 100 токенов = 100 ₽ скидки при оплате.
              </div>
            </>
          )}
        </div>

        <div className="card p-5">
          <div className="font-bold text-[14px] mb-2">История операций</div>
          {transactions.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-ink-3">Операций пока нет</div>
          ) : (
            <div className="divide-y divide-line">
              {transactions.map((t, i) => (
                <div key={i} className="py-2 flex items-center gap-2">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.amount > 0 ? "bg-[#E8F7EE] text-good" : "bg-soft text-ink-2"}`}>
                    <Icon name={t.amount > 0 ? "plus" : "minus"} size={14} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-semibold truncate">{t.title}</div>
                    <div className="text-[10.5px] text-ink-3">{t.sub}</div>
                  </div>
                  <span className={`text-[12.5px] font-bold ${t.amount > 0 ? "text-good" : ""}`}>{t.amount > 0 ? "+" : "−"}{formatPrice(Math.abs(t.amount))}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
