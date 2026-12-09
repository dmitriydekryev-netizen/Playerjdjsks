"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";

export default function AuthPage() {
  const { login, pushToast, state } = useStore();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(true);
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return pushToast("Введите корректный e-mail", "err");
    if (password.length < 6) return pushToast("Пароль должен быть не короче 6 символов", "err");
    if (mode === "register" && !name.trim()) return pushToast("Введите никнейм", "err");
    if (!agree) return pushToast("Примите условия использования", "err");
    login(mode === "register" ? name.trim() : name.trim() || email.split("@")[0], email);
    router.push("/profile");
  };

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
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Минимум 6 символов" className="w-full h-11 rounded-xl border border-line px-3 text-[14px] outline-none focus:border-brand-400" />
            </Labeled>
            <label className="flex items-start gap-2 text-[12px] text-ink-2 cursor-pointer pt-1">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="accent-brand-500 w-4 h-4 mt-0.5" />
              <span>Я принимаю <Link href="/agreement" className="text-brand-600">пользовательское соглашение</Link> и <Link href="/privacy" className="text-brand-600">политику конфиденциальности</Link></span>
            </label>
            <button type="submit" className="btn btn-primary w-full h-11 text-[14px]">
              {mode === "register" ? "Зарегистрироваться" : "Войти"}
            </button>
          </form>

          <div className="mt-3 flex items-center gap-2">
            <span className="flex-1 h-px bg-line" />
            <span className="text-[11px] text-ink-3">или</span>
            <span className="flex-1 h-px bg-line" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[{ l: "Telegram", c: "#2AABEE" }, { l: "VK", c: "#0077FF" }].map((p) => (
              <button
                key={p.l}
                onClick={() => { login(p.l === "Telegram" ? "player_" + Math.floor(Math.random() * 900 + 100) : "vk_user", `${p.l.toLowerCase()}@playerok.demo`); router.push("/profile"); }}
                className="btn btn-outline h-10 text-[13px]"
              >
                <span className="w-4 h-4 rounded-full" style={{ background: p.c }} /> {p.l}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-ink-3 text-center">
            Демо-режим: данные хранятся локально в вашем браузере.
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
