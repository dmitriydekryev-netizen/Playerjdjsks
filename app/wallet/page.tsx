"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { ServerWallet } from "@/components/ServerWallet";
import { formatPrice, formatNumber } from "@/lib/catalog";
import { Icon } from "@/lib/icons";

const METHODS = [
  { id: "СБП", label: "СБП", hint: "по номеру телефона", fee: 0 },
  { id: "Карта", label: "Банковская карта", hint: "Visa · Mastercard · МИР", fee: 0 },
  { id: "ЮMoney", label: "ЮMoney", hint: "кошелёк", fee: 0 },
  { id: "Crypto", label: "Криптовалюта", hint: "USDT · BTC · TON", fee: 0 },
];

export default function WalletPage() {
  const { ready, state, topUp, claimDaily, transferTokens, pushToast, requestPayout } = useStore();
  const [amount, setAmount] = useState(1000);
  const [tab, setTab] = useState<"balance" | "tokens" | "history">("balance");
  const [method, setMethod] = useState("СБП");
  const [card, setCard] = useState("");
  const [toUser, setToUser] = useState("");
  const [transfer, setTransfer] = useState(100);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("СБП");
  const [payoutReq, setPayoutReq] = useState("");
  const [payoutOpen, setPayoutOpen] = useState(false);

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
  const today = new Date().toISOString().slice(0, 10);
  const claimed = state.dailyClaimed === today;
  const tx = state.tx.filter((t) => (filter === "all" ? true : filter === "in" ? t.amount > 0 || (t.tokens ?? 0) > 0 : t.amount < 0 || (t.tokens ?? 0) < 0));

  const pay = () => {
    if (method !== "Карта" && method !== "СБП") {
      topUp(amount, method);
      return;
    }
    const digits = card.replace(/\D/g, "");
    if (digits.length < 10) {
      pushToast("Введите номер карты или телефона (минимум 10 цифр)", "err");
      return;
    }
    if (topUp(amount, `${method} ••${digits.slice(-4)}`)) setCard("");
  };

  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Кошелёк</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">Баланс, токены и история операций</p>

      <ServerWallet />

      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-3 mt-4">
        <div className="card p-5">
          <div className="flex gap-1.5 flex-wrap">
            <button onClick={() => setTab("balance")} className={`chip ${tab === "balance" ? "chip-active" : ""}`}>Баланс</button>
            <button onClick={() => setTab("tokens")} className={`chip ${tab === "tokens" ? "chip-active" : ""}`}>Токены</button>
            <button onClick={() => setTab("history")} className={`chip ${tab === "history" ? "chip-active" : ""}`}>История</button>
          </div>

          {tab === "balance" && (
            <>
              <div className="mt-4 text-[11px] uppercase font-bold text-ink-3">Доступно</div>
              <div className="text-[34px] font-extrabold leading-tight">{formatPrice(u.balance)}</div>

              <div className="mt-3 flex gap-1.5 flex-wrap">
                {[500, 1000, 2000, 5000, 10000].map((n) => (
                  <button key={n} onClick={() => setAmount(n)} className={`chip !text-[12px] !py-1.5 !px-3 ${amount === n ? "chip-active" : ""}`}>+{formatNumber(n)}</button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {METHODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`rounded-xl border p-2 text-left transition ${method === m.id ? "border-brand-500 bg-brand-50/60" : "border-line hover:bg-soft"}`}
                  >
                    <div className="text-[12px] font-bold">{m.label}</div>
                    <div className="text-[10.5px] text-ink-3">{m.hint}</div>
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                <input
                  value={card}
                  onChange={(e) => setCard(e.target.value)}
                  placeholder={method === "Карта" ? "0000 0000 0000 0000" : method === "СБП" ? "+7 900 000-00-00" : "Реквизиты для возврата"}
                  className="h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
                />
                <button onClick={pay} className="btn btn-primary h-10 px-4 text-[13px]">Пополнить {formatPrice(amount)}</button>
              </div>
              <div className="mt-2 text-[11px] text-ink-3 flex items-center gap-1"><Icon name="lock" size={12} /> Демо-режим: реальные списания не производятся</div>

              <div className="mt-4 rounded-xl bg-soft p-3">
                <div className="text-[12px] font-bold mb-1.5">Способы вывода</div>
                <div className="flex flex-wrap gap-1.5 text-[11.5px] text-ink-2">
                  {["Карта", "СБП", "ЮMoney", "USDT"].map((m) => (
                    <span key={m} className="bg-white rounded-lg px-2 py-1 border border-line">{m}</span>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-ink-3">Вывод доступен продавцам после завершения сделки, комиссия 0 ₽.</p>
              </div>
            </>
          )}

          {tab === "tokens" && (
            <>
              <div className="mt-4 text-[11px] uppercase font-bold text-ink-3">Ваши токены</div>
              <div className="text-[34px] font-extrabold leading-tight flex items-center gap-2">
                {formatNumber(u.tokens)}
                <span className="w-7 h-7 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name="token" size={16} /></span>
              </div>
              <div className="mt-2 text-[12px] text-ink-2">≈ {formatPrice(u.tokens)} скидки при оплате заказов</div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => claimDaily()} disabled={claimed} className={`btn h-10 text-[12.5px] ${claimed ? "btn-ghost opacity-60" : "btn-outline"}`}>
                  {claimed ? "Бонус получен сегодня" : "Ежедневный бонус +100"}
                </button>
                <Link href="/giveaways" className="btn btn-primary h-10 text-[12.5px]">Розыгрыши</Link>
              </div>

              <div className="mt-4 rounded-xl border border-line p-3">
                <div className="text-[12px] font-bold mb-1.5">Перевести токены</div>
                <div className="grid grid-cols-[1fr_100px] gap-2">
                  <input value={toUser} onChange={(e) => setToUser(e.target.value)} placeholder="@никнейм" className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
                  <input value={transfer} onChange={(e) => setTransfer(Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))} inputMode="numeric" className="h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
                </div>
                <button onClick={() => transferTokens(toUser, transfer)} className="btn btn-ghost h-9 w-full mt-2 text-[12px]">Отправить {formatNumber(transfer)} токенов</button>
              </div>

              <div className="mt-3 rounded-xl bg-soft p-3 text-[11.5px] text-ink-2 leading-relaxed">
                Токены начисляются за покупки (4% от суммы), отзывы (+50) и ежедневный вход (+100). 1 токен = 1 ₽ скидки.
              </div>
            </>
          )}

          {tab === "balance" && (
            <div className="mt-4 rounded-xl border border-line p-3">
              <button onClick={() => setPayoutOpen((v) => !v)} className="flex w-full items-center justify-between">
                <span className="text-[13px] font-bold">Вывести средства</span>
                <Icon name={payoutOpen ? "chevron-up" : "chevron-down"} size={16} className="text-ink-3" />
              </button>
              {payoutOpen && (
                <div className="mt-2.5 grid gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="mb-1 block text-[10.5px] font-bold uppercase text-ink-3">Сумма, ₽</span>
                      <input
                        value={payoutAmount}
                        onChange={(e) => setPayoutAmount(e.target.value.replace(/\D/g, ""))}
                        placeholder="от 500"
                        inputMode="numeric"
                        className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10.5px] font-bold uppercase text-ink-3">Способ</span>
                      <select value={payoutMethod} onChange={(e) => setPayoutMethod(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none">
                        {["СБП", "Карта МИР", "ЮMoney", "USDT (TRC-20)"].map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </label>
                  </div>
                  <input
                    value={payoutReq}
                    onChange={(e) => setPayoutReq(e.target.value)}
                    placeholder={payoutMethod === "СБП" ? "+7 900 000-00-00" : payoutMethod.includes("USDT") ? "TRC-20 адрес кошелька" : "Реквизиты для выплаты"}
                    className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
                  />
                  <div className="flex items-center justify-between">
                    <button onClick={() => setPayoutAmount(String(Math.min(Math.floor(u.balance), 999999)))} className="text-[11.5px] font-semibold text-brand-600">Вывести всё</button>
                    <button
                      onClick={() => {
                        if (requestPayout(Number(payoutAmount) || 0, payoutMethod, payoutReq)) {
                          setPayoutAmount("");
                          setPayoutReq("");
                          setPayoutOpen(false);
                        }
                      }}
                      className="btn btn-primary h-9 px-4 text-[12.5px]"
                    >
                      Создать заявку
                    </button>
                  </div>
                  <p className="text-[10.5px] text-ink-3">Минимум 500 ₽ · зачисление в течение 24 часов · комиссия 0 ₽</p>
                </div>
              )}
              {state.payouts.length > 0 && (
                <div className="mt-2.5 space-y-1.5 border-t border-line pt-2.5">
                  <div className="text-[10.5px] font-bold uppercase text-ink-3">Заявки на вывод</div>
                  {state.payouts.slice(0, 4).map((p) => (
                    <div key={p.id} className="flex items-center gap-2 text-[11.5px]">
                      <span className="font-bold">{formatPrice(p.amount)}</span>
                      <span className="text-ink-3">{p.method}</span>
                      <span className="ml-auto rounded-md bg-[#FFF4E8] px-2 py-0.5 text-[10px] font-bold text-warn">
                        {p.status === "processing" ? "в обработке" : p.status === "paid" ? "выплачено" : "отклонено"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "history" && (
            <>
              <div className="mt-3 flex gap-1.5">
                {[
                  { id: "all" as const, l: "Все" },
                  { id: "in" as const, l: "Поступления" },
                  { id: "out" as const, l: "Списания" },
                ].map((f) => (
                  <button key={f.id} onClick={() => setFilter(f.id)} className={`chip !text-[12px] !py-1 ${filter === f.id ? "chip-active" : ""}`}>{f.l}</button>
                ))}
              </div>
              {tx.length === 0 ? (
                <div className="py-14 text-center text-[12.5px] text-ink-3">Операций пока нет</div>
              ) : (
                <div className="divide-y divide-line mt-1">
                  {tx.map((t) => (
                    <div key={t.id} className="py-2.5 flex items-center gap-2">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.amount > 0 ? "bg-[#E8F7EE] text-good" : t.tokens ? "bg-brand-50 text-brand-600" : "bg-soft text-ink-2"}`}>
                        <Icon name={t.tokens ? "token" : t.amount > 0 ? "plus" : "minus"} size={14} />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12.5px] font-semibold truncate">{t.title}</div>
                        <div className="text-[10.5px] text-ink-3">{new Date(t.at).toLocaleString("ru-RU")}</div>
                      </div>
                      <span className={`text-[12.5px] font-bold ${t.amount > 0 ? "text-good" : t.tokens ? "text-brand-600" : ""}`}>
                        {t.tokens ? `${t.tokens > 0 ? "+" : "−"}${formatNumber(Math.abs(t.tokens))} ток.` : `${t.amount > 0 ? "+" : "−"}${formatPrice(Math.abs(t.amount))}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="card p-5 h-fit">
          <div className="font-bold text-[14px] mb-2">Сводка</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { l: "Баланс", v: formatPrice(u.balance) },
              { l: "Токены", v: formatNumber(u.tokens) },
              { l: "Заказов", v: String(state.orders.length) },
              { l: "Отзывов", v: String(state.reviews.length) },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-soft p-3">
                <div className="text-[10.5px] uppercase font-bold text-ink-3">{s.l}</div>
                <div className="text-[16px] font-extrabold">{s.v}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-2">
            <Link href="/orders" className="btn btn-outline h-10 w-full text-[12.5px]">Мои покупки</Link>
            <Link href="/seller" className="btn btn-ghost h-10 w-full text-[12.5px]">Кабинет продавца</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
