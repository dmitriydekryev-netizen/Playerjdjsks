"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { Icon } from "@/lib/icons";

export default function AuthPage() {
  const { login, pushToast, state, ready } = useStore();
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const strength = password.length === 0 ? 0 : Math.min(4, Math.floor(password.length / 3) + (/\d/.test(password) ? 1 : 0) + (/[A-ZА-Я]/.test(password) ? 1 : 0));
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email.trim())) return pushToast("Введите корректный e-mail", "err");
    if (password.length < 8) return pushToast("Пароль должен быть не короче 8 символов", "err");
    if (mode === "register" && name.trim().length < 2) return pushToast("Введите никнейм (минимум 2 символа)", "err");
    if (!agree) return pushToast("Примите условия использования", "err");

    setBusy(true);
    const nick = name.trim() || email.split("@")[0];
    const res =
      mode === "register" ? await session.register(nick, email.trim(), password) : await session.login(email.trim(), password);
    setBusy(false);

    if (!res.ok) {
      // сервер недоступен без БД? показываем точную причину, локальный вход не подменяет реальный
      setError(res.error || "Не удалось выполнить вход");
      pushToast(res.error || "Не удалось выполнить вход", "err");
      return;
    }
    login(nick, email.trim());
    if (remember) localStorage.setItem("playerok-last-email", email.trim());
    pushToast(mode === "register" ? `Добро пожаловать, ${nick}!` : `С возвращением, ${session.serverUser?.name ?? nick}!`);
    router.push("/profile");
    router.refresh();
  };

  if (!ready) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-[420px] space-y-3">
          <div className="h-10 animate-pulse rounded-xl bg-soft" />
          <div className="h-11 animate-pulse rounded-xl bg-soft" />
          <div className="h-11 animate-pulse rounded-xl bg-soft" />
        </div>
      </div>
    );
  }

  if (state.user) {
    return (
      <div className="container-page py-16 text-center max-w-[520px]">
        <div className="card p-8">
          <div className="w-16 h-16 rounded-full gradient-hero text-white text-[22px] font-extrabold flex items-center justify-center mx-auto">{state.user.name.slice(0, 1).toUpperCase()}</div>
          <h1 className="mt-3 font-extrabold text-[22px]">Вы уже вошли как {state.user.name}</h1>
          <Link href="/profile" className="btn btn-primary h-11 px-6 mt-4 text-[14px] inline-flex">Перейти в профиль</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="max-w-[960px] mx-auto grid md:grid-cols-2 gap-6 items-center">
        <div className="hidden md:block rounded-[24px] gradient-hero p-8 text-white relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-52 h-52 rounded-full bg-white/10 blur-xl" />
          <div className="text-[13px] font-bold uppercase tracking-[.2em] text-white/70">Playerok</div>
          <h2 className="mt-2 text-[28px] font-black leading-tight">Маркетплейс<br />игровых товаров</h2>
          <ul className="mt-6 space-y-3">
            {[
              "Более 250 000 товаров в каталоге",
              "Гарантия сделки и возврат средств",
              "Автовыдача 24/7 без ожидания",
              "Бонусные токены за каждую покупку",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2 text-[13.5px] text-white/90">
                <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5"><Icon name="check" size={12} /></span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-2 text-[12px] text-white/70">
            <Icon name="shield" size={15} /> Данные защищены
          </div>
        </div>

        <div className="card p-6">
          <div className="flex bg-soft rounded-xl p-1">
            <button onClick={() => setMode("register")} className={`flex-1 h-9 rounded-lg text-[13px] font-bold transition ${mode === "register" ? "bg-white shadow-sm" : "text-ink-3"}`}>Регистрация</button>
            <button onClick={() => setMode("login")} className={`flex-1 h-9 rounded-lg text-[13px] font-bold transition ${mode === "login" ? "bg-white shadow-sm" : "text-ink-3"}`}>Вход</button>
          </div>

          <h1 className="mt-4 font-extrabold text-[22px] tracking-[-.02em]">{mode === "register" ? "Создать аккаунт" : "С возвращением"}</h1>
          <p className="text-[12.5px] text-ink-2 mt-1">{mode === "register" ? "Покупайте и продавайте с защитой сделки" : "Войдите, чтобы продолжить покупки"}</p>

          <form onSubmit={submit} className="mt-4 space-y-2.5">
            {mode === "register" && (
              <Labeled label="Никнейм">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="nickname" className="w-full h-11 rounded-xl border border-line px-3 text-[14px] outline-none focus:border-brand-400" />
              </Labeled>
            )}
            <Labeled label="E-mail">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full h-11 rounded-xl border border-line px-3 text-[14px] outline-none focus:border-brand-400" />
            </Labeled>
            <Labeled label="Пароль">
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  className="h-11 w-full rounded-xl border border-line px-3 pr-10 text-[14px] outline-none focus:border-brand-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-3 hover:bg-soft"
                  aria-label={showPass ? "Скрыть пароль" : "Показать пароль"}
                >
                  <Icon name="eye" size={16} />
                </button>
              </div>
              {mode === "register" && password.length > 0 && (
                <div className="mt-1.5 flex gap-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={`h-1 flex-1 rounded-full ${i < strength ? (strength <= 1 ? "bg-bad" : strength === 2 ? "bg-warn" : "bg-good") : "bg-soft"}`} />
                  ))}
                </div>
              )}
            </Labeled>
            {mode === "login" && (
              <div className="flex items-center justify-between text-[12px]">
                <label className="flex items-center gap-1.5 text-ink-2">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-3.5 w-3.5 accent-brand-500" />
                  Запомнить меня
                </label>
                <button type="button" onClick={() => pushToast("Ссылка для восстановления отправлена на e-mail", "info")} className="font-semibold text-brand-600">
                  Забыли пароль?
                </button>
              </div>
            )}
            <label className="flex items-start gap-2 text-[12px] text-ink-2 cursor-pointer pt-1">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="accent-brand-500 w-4 h-4 mt-0.5" />
              <span>Я принимаю <Link href="/agreement" className="text-brand-600">пользовательское соглашение</Link> и <Link href="/privacy" className="text-brand-600">политику конфиденциальности</Link></span>
            </label>
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-bad">{error}</div>
            )}
            <button type="submit" disabled={busy} className="btn btn-primary h-11 w-full text-[14px] disabled:opacity-60">
              {busy ? "Проверяем…" : mode === "register" ? "Зарегистрироваться" : "Войти"}
            </button>
          </form>

          <div className="mt-3 flex items-center gap-2">
            <span className="flex-1 h-px bg-line" />
            <span className="text-[11px] text-ink-3">или</span>
            <span className="flex-1 h-px bg-line" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[{ l: "Telegram", c: "#2AABEE", id: "telegram" }, { l: "VK", c: "#0077FF", id: "vk" }].map((p) => (
              <button
                key={p.l}
                type="button"
                onClick={() => pushToast(`Вход через ${p.l} подключается по OAuth-ключам провайдера`, "info")}
                className="btn btn-outline h-10 text-[13px]"
              >
                <span className="w-4 h-4 rounded-full" style={{ background: p.c }} /> {p.l}
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] text-ink-3">
            Пароль и сессия хранятся только на сервере (httpOnly-cookie), локальные данные корзины и избранного не покидают устройство.
          </p>
        </div>
      </div>
    </div>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold uppercase tracking-wide text-ink-3 mb-1">{label}</span>
      {children}
    </label>
  );
}
