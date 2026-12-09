"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { ThemePicker } from "@/lib/theme";
import { Icon } from "@/lib/icons";

export default function SettingsPage() {
  const { ready, state, pushToast, logout, updateProfile } = useStore();
  const [tab, setTab] = useState<"profile" | "security" | "notifications" | "payouts" | "appearance">("profile");
  const [notif, setNotif] = useState({ orders: true, promo: true, news: false, chat: true });
  const [pushState, setPushState] = useState<"default" | "granted" | "denied" | "unsupported">("default");
  const [draft, setDraft] = useState({ name: "", email: "", bio: "", phone: "" });
  const [loaded, setLoaded] = useState(false);
  const [pass, setPass] = useState({ current: "", next: "", repeat: "" });
  const [twoFa, setTwoFa] = useState(false);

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
  if (!loaded && u) {
    setLoaded(true);
    setDraft({ name: u.name, email: u.email, bio: u.bio ?? "", phone: u.phone ?? "" });
  }

  return (
    <div className="container-page pt-5 max-w-[760px]">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Настройки аккаунта</h1>
      <div className="flex gap-1.5 mt-3">
        {[
          { id: "profile" as const, label: "Профиль" },
          { id: "security" as const, label: "Безопасность" },
          { id: "notifications" as const, label: "Уведомления" },
          { id: "payouts" as const, label: "Выплаты" },
          { id: "appearance" as const, label: "Оформление" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`chip ${tab === t.id ? "chip-active" : ""}`}>{t.label}</button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="card p-5 mt-3 grid gap-2.5">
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
            <textarea value={draft.bio} onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))} placeholder="Расскажите о себе…" className="w-full h-20 rounded-lg border border-line p-2.5 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <label className="block">
            <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Телефон для связи</span>
            <input value={draft.phone} onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))} placeholder="+7 900 000-00-00" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (draft.name.trim().length < 2) { pushToast("Никнейм слишком короткий", "err"); return; }
                if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft.email)) { pushToast("Проверьте e-mail", "err"); return; }
                updateProfile({ name: draft.name.trim(), email: draft.email.trim(), bio: draft.bio, phone: draft.phone });
              }}
              className="btn btn-primary h-10 px-5 text-[13px]"
            >
              Сохранить изменения
            </button>
            <Link href={`/profile/${u.name.toLowerCase().replace(/[^a-z0-9а-я]/g, "") || "player"}/products`} className="btn btn-ghost h-10 px-4 text-[13px]">
              Мой публичный профиль
            </Link>
          </div>
        </div>
      )}

      {tab === "security" && (
        <div className="card p-5 mt-3 grid gap-2.5">
          {[
            { k: "current" as const, l: "Текущий пароль", p: "••••••••" },
            { k: "next" as const, l: "Новый пароль", p: "Минимум 6 символов" },
            { k: "repeat" as const, l: "Повторите пароль", p: "••••••••" },
          ].map((f) => (
            <label key={f.l} className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">{f.l}</span>
              <input
                type="password"
                value={pass[f.k]}
                onChange={(e) => setPass((p) => ({ ...p, [f.k]: e.target.value }))}
                placeholder={f.p}
                className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                if (pass.next.length < 6) return pushToast("Новый пароль должен быть не короче 6 символов", "err");
                if (pass.next !== pass.repeat) return pushToast("Пароли не совпадают", "err");
                setPass({ current: "", next: "", repeat: "" });
                pushToast("Пароль обновлён");
              }}
              className="btn btn-primary h-10 px-5 text-[13px]"
            >
              Сменить пароль
            </button>
            <button
              onClick={() => {
                setTwoFa(!twoFa);
                pushToast(twoFa ? "Двухфакторная аутентификация отключена" : "2FA включена: код будет приходить на e-mail", "info");
              }}
              className={`btn h-10 px-4 text-[13px] ${twoFa ? "btn-ghost" : "btn-outline"}`}
            >
              {twoFa ? "2FA включена" : "Включить 2FA"}
            </button>
          </div>
          <div className="mt-1 rounded-xl border border-line p-3">
            <div className="text-[12.5px] font-bold">Активные сессии</div>
            <div className="mt-1.5 space-y-1.5">
              {[
                { d: "Это устройство", m: "Браузер · сейчас", now: true },
                { d: "Мобильное приложение", m: "iOS · 2 дня назад", now: false },
              ].map((s2) => (
                <div key={s2.d} className="flex items-center gap-2 text-[11.5px]">
                  <Icon name={s2.now ? "check" : "phone"} size={13} className={s2.now ? "text-good" : "text-ink-3"} />
                  <span className="font-semibold">{s2.d}</span>
                  <span className="text-ink-3">{s2.m}</span>
                  {!s2.now && (
                    <button onClick={() => pushToast("Сессия завершена", "info")} className="ml-auto font-semibold text-bad">Выйти</button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 rounded-xl bg-soft p-3 flex items-start gap-2">
            <Icon name="shield" size={16} className="text-good mt-0.5" />
            <div className="text-[12px] text-ink-2">Мы никогда не просим пароль от игрового аккаунта. Если продавец просит — пожалуйста, сообщите в поддержку.</div>
          </div>
          <button onClick={logout} className="btn btn-outline h-10 px-4 text-[13px] text-bad w-fit mt-1">Выйти из аккаунта</button>
        </div>
      )}

      {tab === "payouts" && (
        <div className="card p-5 mt-3 grid gap-3">
          <div className="grid sm:grid-cols-3 gap-2">
            {[
              { l: "Баланс", v: `${u.balance.toLocaleString("ru-RU")} ₽` },
              { l: "Доступно к выводу", v: `${Math.max(0, u.balance).toLocaleString("ru-RU")} ₽` },
              { l: "Комиссия", v: "0 ₽" },
            ].map((x) => (
              <div key={x.l} className="rounded-xl bg-soft p-3">
                <div className="text-[10.5px] uppercase font-bold text-ink-3">{x.l}</div>
                <div className="text-[16px] font-extrabold">{x.v}</div>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Способ получения</span>
              <select className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none">
                <option>Карта МИР</option>
                <option>СБП по номеру телефона</option>
                <option>ЮMoney</option>
                <option>USDT (TRC-20)</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Реквизиты</span>
              <input placeholder="0000 0000 0000 0000" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { window.location.href = "/wallet"; }}
              className="btn btn-primary h-10 px-5 text-[13px]"
            >
              Вывести средства
            </button>
            <Link href="/wallet" className="btn btn-outline h-10 px-4 text-[13px]">История операций</Link>
          </div>
          <p className="text-[11.5px] text-ink-3">Выплаты продавцам приходят после подтверждения получения товара покупателем. Реквизиты видны только платёжному провайдеру.</p>
        </div>
      )}

      {tab === "appearance" && (
        <div className="card mt-3 grid gap-3 p-5">
          <div>
            <div className="text-[13px] font-bold">Тема интерфейса</div>
            <p className="mt-0.5 text-[11.5px] text-ink-3">
              Тёмная тема снижает нагрузку на глаза вечером. Выбор сохраняется на устройстве и применяется до загрузки страницы.
            </p>
          </div>
          <ThemePicker />
          <div className="rounded-xl bg-soft p-3 text-[11.5px] text-ink-2">
            «Как в системе» — следует настройке телефона или компьютера и меняется автоматически при её переключении.
          </div>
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

          <div className="mt-2 rounded-xl border border-line p-3">
            <div className="text-[12.5px] font-bold">Push-уведомления в браузере</div>
            <p className="mt-0.5 text-[11.5px] text-ink-3">
              Уведомления о выдаче товара и сообщениях продавца, даже если вкладка закрыта.
            </p>
            <button
              onClick={async () => {
                if (typeof window === "undefined" || !("Notification" in window)) {
                  setPushState("unsupported");
                  pushToast("Браузер не поддерживает push-уведомления", "err");
                  return;
                }
                const res = await Notification.requestPermission();
                setPushState(res as typeof pushState);
                if (res === "granted") {
                  new Notification("Playerok", { body: "Push-уведомления включены. Сообщим о выдаче товара.", icon: "/icons/icon-192.png" });
                  pushToast("Push-уведомления включены");
                } else {
                  pushToast("Разрешение не выдано — уведомления в браузере отключены", "info");
                }
              }}
              className="btn btn-outline mt-2 h-9 px-3 text-[12px]"
            >
              {pushState === "granted" ? "Уведомления включены" : pushState === "denied" ? "Заблокировано в браузере" : "Разрешить уведомления"}
            </button>
          </div>
          <button
            onClick={() => {
              localStorage.setItem("playerok-notif-prefs", JSON.stringify(notif));
              pushToast("Настройки уведомлений сохранены");
            }}
            className="btn btn-primary h-10 w-fit px-5 text-[13px]"
          >
            Сохранить настройки
          </button>
        </div>
      )}
    </div>
  );
}
