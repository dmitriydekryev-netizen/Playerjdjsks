"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";

export default function SettingsPage() {
  const { ready, state, pushToast, logout } = useStore();
  const [tab, setTab] = useState<"profile" | "security" | "notifications">("profile");
  const [notif, setNotif] = useState({ orders: true, promo: true, news: false, chat: true });

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;
  if (!state.user) {
    return (
      <div className="container-page py-16 text-center max-w-[520px]">
        <div className="card p-8">
          <h1 className="font-extrabold text-[22px]">Требуется вход</h1>
          <Link href="/auth" className="btn btn-primary h-11 px-6 mt-4 text-[14px] inline-flex">Войти</Link>
        </div>
      </div>
    );
  }
  const u = state.user;

  return (
    <div className="container-page pt-5 max-w-[760px]">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Настройки аккаунта</h1>
      <div className="flex gap-1.5 mt-3">
        {[
          { id: "profile" as const, label: "Профиль" },
          { id: "security" as const, label: "Безопасность" },
          { id: "notifications" as const, label: "Уведомления" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`chip ${tab === t.id ? "chip-active" : ""}`}>{t.label}</button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="card p-5 mt-3 grid gap-2.5">
          <label className="block">
            <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Никнейм</span>
            <input defaultValue={u.name} className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <label className="block">
            <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">E-mail</span>
            <input defaultValue={u.email} className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <label className="block">
            <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">О себе</span>
            <textarea placeholder="Расскажите о себе…" className="w-full h-20 rounded-lg border border-line p-2.5 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <div>
            <button onClick={() => pushToast("Настройки сохранены")} className="btn btn-primary h-10 px-5 text-[13px]">Сохранить изменения</button>
          </div>
        </div>
      )}

      {tab === "security" && (
        <div className="card p-5 mt-3 grid gap-2.5">
          {[
            { l: "Текущий пароль", p: "••••••••" },
            { l: "Новый пароль", p: "Минимум 6 символов" },
            { l: "Повторите пароль", p: "••••••••" },
          ].map((f) => (
            <label key={f.l} className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">{f.l}</span>
              <input type="password" placeholder={f.p} className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => pushToast("Пароль обновлён")} className="btn btn-primary h-10 px-5 text-[13px]">Сменить пароль</button>
            <button onClick={() => pushToast("Подтверждение по e-mail отправлено", "info")} className="btn btn-outline h-10 px-4 text-[13px]">Включить 2FA</button>
          </div>
          <div className="mt-2 rounded-xl bg-soft p-3 flex items-start gap-2">
            <Icon name="shield" size={16} className="text-good mt-0.5" />
            <div className="text-[12px] text-ink-2">Мы никогда не просим пароль от игрового аккаунта. Если продавец просит — пожалуйста, сообщите в поддержку.</div>
          </div>
          <button onClick={logout} className="btn btn-outline h-10 px-4 text-[13px] text-bad w-fit mt-1">Выйти из аккаунта</button>
        </div>
      )}

      {tab === "notifications" && (
        <div className="card p-5 mt-3 space-y-2">
          {[
            { k: "orders" as const, l: "Статусы заказов", d: "Оплата, выдача товара, подтверждение" },
            { k: "chat" as const, l: "Сообщения в чатах", d: "Новые сообщения от продавцов и поддержки" },
            { k: "promo" as const, l: "Акции и скидки", d: "Персональные предложения и распродажи" },
            { k: "news" as const, l: "Новости площадки", d: "Обновления сервиса и новые игры" },
          ].map((n) => (
            <label key={n.k} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-soft cursor-pointer">
              <div className="flex-1">
                <div className="text-[13px] font-semibold">{n.l}</div>
                <div className="text-[11.5px] text-ink-3">{n.d}</div>
              </div>
              <button
                onClick={() => setNotif((s) => ({ ...s, [n.k]: !s[n.k] }))}
                className={`w-11 h-6 rounded-full relative transition ${notif[n.k] ? "bg-brand-500" : "bg-line"}`}
                aria-label={n.l}
              >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${notif[n.k] ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
