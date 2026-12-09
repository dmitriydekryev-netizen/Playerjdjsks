"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { formatPrice, formatNumber, plural } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";

export default function ProfilePage() {
  const { ready, state, pushToast, addTokens, updateProfile, claimDaily } = useStore();
  const [tab, setTab] = useState<"overview" | "settings" | "wallet">("overview");
  const [draft, setDraft] = useState({ name: "", email: "", bio: "" });
  const [loaded, setLoaded] = useState(false);

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  if (!state.user) {
    return (
      <div className="container-page py-16 text-center max-w-[520px]">
        <div className="card p-8">
          <div className="w-16 h-16 rounded-full bg-soft text-ink-3 flex items-center justify-center mx-auto">
            <Icon name="user" size={28} />
          </div>
          <h1 className="mt-3 font-extrabold text-[22px]">Вы не авторизованы</h1>
          <p className="text-[13px] text-ink-2 mt-1">Войдите или создайте аккаунт, чтобы видеть заказы, чаты и баланс.</p>
          <Link href="/auth" className="btn btn-primary h-11 px-6 mt-4 text-[14px] inline-flex">Войти или зарегистрироваться</Link>
        </div>
      </div>
    );
  }

  const u = state.user;
  if (!loaded && u) {
    setLoaded(true);
    setDraft({ name: u.name, email: u.email, bio: u.bio ?? "" });
  }
  const spent = state.orders.reduce((a, b) => a + b.total, 0);
  const active = state.orders.filter((o) => o.status !== "completed" && o.status !== "cancelled").length;

  return (
    <div className="container-page pt-5">
      <div className="card overflow-hidden">
        <div className="h-28 gradient-hero relative">
          <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        </div>
        <div className="px-5 pb-5 -mt-10">
          <div className="flex items-end gap-4 flex-wrap">
            <div className="w-20 h-20 rounded-3xl gradieflex gradient-hero text-white text-[28px] font-extrabold flex items-center justify-center ring-4 ring-white">
              {u.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0 pb-1">
              <h1 className="font-extrabold text-[22px] tracking-[-.02em] flex items-center gap-1.5">
                {u.name}
                <Icon name="verified" size={17} className="text-brand-500" />
              </h1>
              <div className="text-[12.5px] text-ink-2">{u.email} · на Playerok с {new Date(u.joined).getFullYear()}</div>
            </div>
            <div className="flex gap-2 pb-1">
              <Link href="/seller" className="btn btn-outline h-10 px-4 text-[12.5px]"><Icon name="tag" size={15} /> Продать</Link>
              <Link href="/settings" className="btn btn-ghost h-10 px-4 text-[12.5px]"><Icon name="settings" size={15} /> Настройки</Link>
            </div>
          </div>

          <div className="mt-4 flex gap-1.5 flex-wrap">
            {[
              { id: "overview" as const, label: "Обзор" },
              { id: "wallet" as const, label: "Кошелёк и токены" },
              { id: "settings" as const, label: "Настройки" },
            ].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`chip ${tab === t.id ? "chip-active" : ""}`}>{t.label}</button>
            ))}
          </div>
        </div>
      </div>

      {tab === "overview" && (
        <div className="grid lg:grid-cols-3 gap-3 mt-3">
          <div className="card p-4">
            <div className="text-[11px] font-bold uppercase text-ink-3">Заказы</div>
            <div className="text-[24px] font-extrabold mt-1">{state.orders.length}</div>
            <div className="text-[11.5px] text-ink-2">{active} активных</div>
            <Link href="/orders" className="text-[12px] font-semibold text-brand-600 mt-2 inline-block">Все заказы →</Link>
          </div>
          <div className="card p-4">
            <div className="text-[11px] font-bold uppercase text-ink-3">Потрачено</div>
            <div className="text-[24px] font-extrabold mt-1">{formatPrice(spent)}</div>
            <div className="text-[11.5px] text-ink-2">за всё время</div>
          </div>
          <div className="card p-4">
            <div className="text-[11px] font-bold uppercase text-ink-3">Токены</div>
            <div className="text-[24px] font-extrabold mt-1 flex items-center gap-1.5">
              {formatNumber(u.tokens)} <span className="w-5 h-5 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name="token" size={12} /></span>
            </div>
            <div className="text-[11.5px] text-ink-2">≈ {formatPrice(u.tokens)} при оплате</div>
          </div>

          <div className="card p-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="font-bold text-[14px]">Последние заказы</div>
              <Link href="/orders" className="text-[12px] font-semibold text-brand-600">Все</Link>
            </div>
            {state.orders.length === 0 ? (
              <div className="py-6 text-center text-[12.5px] text-ink-3">Заказов пока нет</div>
            ) : (
              <div className="mt-2 divide-y divide-line">
                {state.orders.slice(0, 4).map((o) => (
                  <div key={o.id} className="py-2 flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-semibold truncate">{o.items[0]?.title}</div>
                      <div className="text-[11px] text-ink-3">{o.number} · {new Date(o.createdAt).toLocaleDateString("ru-RU")}</div>
                    </div>
                    <span className="text-[12.5px] font-bold">{formatPrice(o.total)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-4">
            <div className="font-bold text-[14px] mb-2">Продажи</div>
            <div className="flex items-center gap-2">
              <Stars value={u.rating} size={13} />
              <span className="text-[12.5px] font-bold">{u.rating.toFixed(1)}</span>
            </div>
            <div className="text-[12px] text-ink-2 mt-1">{`${u.sales} ${plural(u.sales, ["продажа", "продажи", "продаж"])} · ${u.reviews} ${plural(u.reviews, ["отзыв", "отзыва", "отзывов"])}`}</div>
            <div className="mt-3 rounded-xl bg-soft p-3 text-[12px] text-ink-2">
              {u.isSeller ? "Вы продавец. Управляйте товарами в центре продавца." : "Станьте продавцом — размещайте товары бесплатно."}
            </div>
            <Link href="/seller" className="btn btn-light-blue h-9 w-full mt-2 text-[12px]">Центр продавца</Link>
          </div>
        </div>
      )}

      {tab === "wallet" && (
        <div className="grid lg:grid-cols-2 gap-3 mt-3">
          <div className="card p-5">
            <div className="text-[11px] font-bold uppercase text-ink-3">Баланс</div>
            <div className="text-[30px] font-extrabold mt-1">{formatPrice(u.balance)}</div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[500, 1000, 2000].map((n) => (
                <button key={n} onClick={() => { window.location.href = "/wallet"; }} className="btn btn-ghost h-10 text-[12.5px]">+{formatPrice(n)}</button>
              ))}
            </div>
            <div className="mt-3 text-[12px] text-ink-2 leading-relaxed">
              Баланс можно использовать для оплаты заказов без комиссии. Пополнение — через платёжную систему в разделе «Кошелёк».
            </div>
          </div>
          <div className="card p-5">
            <div className="text-[11px] font-bold uppercase text-ink-3">Бонусные токены</div>
            <div className="text-[30px] font-extrabold mt-1 flex items-center gap-2">
              {formatNumber(u.tokens)}
              <span className="w-6 h-6 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name="token" size={14} /></span>
            </div>
            <p className="text-[12px] text-ink-2 mt-2 leading-relaxed">
              4% от каждой покупки начисляются токенами. Токены участвуют в розыгрышах призов и обмениваются на скидки.
            </p>
            <div className="mt-3 flex gap-2">
              <Link href="/giveaways" className="btn btn-primary h-10 px-4 text-[12.5px]">Участвовать в розыгрыше</Link>
              <button
                onClick={() => claimDaily()}
                className="btn btn-outline h-10 px-4 text-[12.5px] disabled:opacity-60"
                disabled={state.dailyClaimed === new Date().toISOString().slice(0, 10)}
              >
                {state.dailyClaimed === new Date().toISOString().slice(0, 10) ? "Бонус получен сегодня" : "Ежедневный бонус +100"}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="card p-5 mt-3 max-w-[620px]">
          <div className="font-bold text-[15px]">Настройки профиля</div>
          <div className="mt-3 grid gap-2.5">
            <label className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Никнейм</span>
              <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
            </label>
            <label className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">E-mail</span>
              <input value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
            </label>
            <label className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">О себе</span>
              <textarea value={draft.bio} onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))} className="w-full h-20 rounded-lg border border-line p-2.5 text-[13px] outline-none focus:border-brand-400" placeholder="Расскажите о себе…" />
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (draft.name.trim().length < 2) return pushToast("Никнейм слишком короткий", "err");
                  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email)) return pushToast("Проверьте e-mail", "err");
                  updateProfile({ name: draft.name.trim(), email: draft.email.trim(), bio: draft.bio });
                }}
                className="btn btn-primary h-10 px-5 text-[13px] w-fit"
              >
                Сохранить
              </button>
              <Link href="/settings" className="btn btn-ghost h-10 px-4 text-[13px]">Все настройки</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
