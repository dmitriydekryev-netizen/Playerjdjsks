"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { formatPrice } from "@/lib/catalog";
import { api, type ServerLedger, type ServerPayout } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useStore } from "@/lib/store";

const TOPUPS = [500, 1000, 2500, 5000];
const METHODS = ["СБП", "Карта", "ЮMoney", "Crypto"];

const LABEL: Record<string, string> = {
  topup: "Пополнение",
  escrow_hold: "Эскроу (покупка)",
  escrow_release: "Выплата за заказ",
  refund: "Возврат",
  payout: "Вывод средств",
  commission: "Комиссия площадки",
  bonus: "Бонус",
};

/**
 * Серверный кошелёк: реальный баланс, удержания, выплаты и история операций.
 * Отдельный блок от локального «демо-кабинета», чтобы деньги никогда не путались.
 */
export function ServerWallet() {
  const { serverUser, loading, refresh } = useSession();
  const { pushToast } = useStore();
  const [payouts, setPayouts] = useState<ServerPayout[]>([]);
  const [ledger, setLedger] = useState<ServerLedger[]>([]);
  const [amount, setAmount] = useState(1000);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [providerMsg, setProviderMsg] = useState<string | null>(null);
  const [out, setOut] = useState({ amount: "", method: "СБП", requisites: "" });

  const load = useCallback(async () => {
    const res = await api.payouts();
    if (res.ok) {
      setPayouts(res.data.payouts);
      setLedger(res.data.ledger);
    }
  }, []);

  useEffect(() => {
    if (serverUser) void load();
  }, [serverUser, load]);

  if (loading) return <div className="card mt-4 p-5 text-[12.5px] text-ink-3">Загрузка серверного счёта…</div>;
  if (!serverUser) {
    return (
      <div className="card mt-4 p-5">
        <h2 className="text-[15px] font-extrabold">Серверный счёт</h2>
        <p className="mt-1 text-[12.5px] text-ink-2">
          Реальный баланс, эскроу и вывод средств доступны после входа. Все финансовые операции выполняются на сервере.
        </p>
        <Link href="/auth" className="btn btn-primary mt-3 inline-flex h-10 px-4 text-[13px]">Войти в аккаунт</Link>
      </div>
    );
  }

  const sum = custom ? Math.round(Number(custom)) : amount;

  const doTopup = async () => {
    setBusy(true);
    setProviderMsg(null);
    const res = await api.topup(sum);
    setBusy(false);
    if (!res.ok) {
      setProviderMsg(res.error);
      pushToast(res.error, "err");
      return;
    }
    pushToast(`Баланс пополнен на ${formatPrice(sum)} (демо-платёж)`, "info");
    await refresh();
    await load();
  };

  const doPayout = async () => {
    const value = Math.round(Number(out.amount));
    if (!Number.isFinite(value) || value < 500) return pushToast("Минимальная сумма вывода — 500 ₽", "err");
    if (out.requisites.trim().length < 4) return pushToast("Укажите реквизиты", "err");
    setBusy(true);
    const res = await api.requestPayout({ amount: value, method: out.method, requisites: out.requisites });
    setBusy(false);
    if (!res.ok) return pushToast(res.error, "err");
    pushToast("Заявка на вывод создана, средства зарезервированы");
    setOut({ amount: "", method: out.method, requisites: "" });
    await refresh();
    await load();
  };

  return (
    <section className="card mt-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[15px] font-extrabold">Серверный счёт</h2>
        <span className="rounded-md bg-[#E8F7EE] px-2 py-0.5 text-[10.5px] font-bold text-good">эскроу на сервере</span>
        <span className="ml-auto text-[11px] text-ink-3">{serverUser.email}</span>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {[
          { l: "Доступно", v: formatPrice(serverUser.balance) },
          { l: "В эскроу / выводе", v: formatPrice(serverUser.held) },
          { l: "Роль", v: serverUser.role },
        ].map((x) => (
          <div key={x.l} className="rounded-xl bg-soft p-3">
            <div className="text-[10.5px] font-bold uppercase tracking-wide text-ink-3">{x.l}</div>
            <div className="mt-0.5 text-[16px] font-extrabold leading-tight">{x.v}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <div className="text-[12.5px] font-bold">Пополнить баланс</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TOPUPS.map((v) => (
              <button
                key={v}
                onClick={() => { setAmount(v); setCustom(""); }}
                className={`chip ${!custom && amount === v ? "chip-active" : ""}`}
              >
                {formatPrice(v)}
              </button>
            ))}
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))}
              placeholder="Своя сумма"
              inputMode="numeric"
              className="h-8 w-[110px] rounded-full border border-line px-3 text-[12.5px] outline-none focus:border-brand-400"
            />
          </div>
          <button onClick={() => void doTopup()} disabled={busy || !(sum >= 100)} className="btn btn-primary mt-2 h-10 w-full text-[13px] disabled:opacity-60">
            {busy ? "Обрабатываем…" : `Пополнить на ${formatPrice(sum || 0)}`}
          </button>
          <p className="mt-1.5 text-[11px] text-ink-3">
            Реальная оплата проходит через официальный API платёжной системы, баланс зачисляется после её подтверждения.
            Пока ключей нет, доступно демо-пополнение — такие операции помечены в истории.
          </p>
          {providerMsg && <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11.5px] text-ink-2">{providerMsg}</div>}
        </div>

        <div>
          <div className="text-[12.5px] font-bold">Вывести средства</div>
          <div className="mt-2 grid gap-1.5">
            <div className="flex gap-1.5">
              <input
                value={out.amount}
                onChange={(e) => setOut((o) => ({ ...o, amount: e.target.value.replace(/\D/g, "") }))}
                placeholder={`Сумма, от 500 ₽ (доступно ${formatPrice(serverUser.balance)})`}
                inputMode="numeric"
                className="h-10 min-w-0 flex-1 rounded-xl border border-line px-3 text-[13px] outline-none focus:border-brand-400"
              />
              <button
                onClick={() => setOut((o) => ({ ...o, amount: String(Math.floor(serverUser.balance)) }))}
                className="btn btn-ghost h-10 px-3 text-[12px]"
              >
                Всё
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {METHODS.map((m) => (
                <button key={m} onClick={() => setOut((o) => ({ ...o, method: m }))} className={`chip ${out.method === m ? "chip-active" : ""}`}>{m}</button>
              ))}
            </div>
            <input
              value={out.requisites}
              onChange={(e) => setOut((o) => ({ ...o, requisites: e.target.value }))}
              placeholder={out.method === "СБП" ? "Телефон +7…" : out.method === "Карта" ? "Номер карты" : out.method === "Crypto" ? "Адрес кошелька USDT" : "Кошелёк ЮMoney"}
              className="h-10 rounded-xl border border-line px-3 text-[13px] outline-none focus:border-brand-400"
            />
            <button onClick={() => void doPayout()} disabled={busy} className="btn btn-outline h-10 text-[13px] disabled:opacity-60">
              Создать заявку на вывод
            </button>
          </div>
        </div>
      </div>

      {payouts.length > 0 && (
        <div className="mt-4">
          <div className="text-[12.5px] font-bold">Мои заявки на вывод</div>
          <div className="mt-1.5 divide-y divide-line">
            {payouts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-2 py-2 text-[12px]">
                <span className="font-bold">{formatPrice(p.amount)}</span>
                <span className="text-ink-3">{p.method} · {p.requisites}</span>
                <span className="chip ml-auto !px-2 !py-0.5 !text-[10.5px]">
                  {p.status === "pending" ? "Ожидает" : p.status === "paid" ? "Выплачено" : p.status === "rejected" ? "Отклонено" : "В обработке"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4">
        <div className="text-[12.5px] font-bold">История операций (сервер)</div>
        {ledger.length === 0 ? (
          <div className="mt-1.5 text-[11.5px] text-ink-3">Операций пока нет.</div>
        ) : (
          <div className="mt-1.5 divide-y divide-line">
            {ledger.slice(0, 10).map((l) => (
              <div key={l.id} className="flex items-center gap-2 py-2 text-[11.5px]">
                <Icon name={l.amount >= 0 ? "plus" : "minus"} size={12} className={l.amount >= 0 ? "text-good" : "text-bad"} />
                <span className="font-semibold">{LABEL[l.type] ?? l.type}</span>
                <span className="truncate text-ink-3">{l.note}</span>
                <span className={`ml-auto shrink-0 font-bold ${l.amount >= 0 ? "text-good" : "text-ink"}`}>
                  {l.amount >= 0 ? "+" : ""}{formatPrice(Math.abs(l.amount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
