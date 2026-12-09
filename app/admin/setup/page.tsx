"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/lib/icons";

const DEFAULT_EMAIL = "admin@playerok.demo";
const DEFAULT_PASSWORD = "PlayerokAdmin2026";

/**
 * Первичная настройка администратора прямо из интерфейса.
 * Работает только пока в системе нет ни одного администратора —
 * сервер отвечает 409 после создания первого.
 */
export default function AdminSetupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ token: "", email: DEFAULT_EMAIL, password: DEFAULT_PASSWORD, name: "Admin" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/bootstrap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setBusy(false);
      setError(json.error || "Не удалось создать администратора");
      return;
    }
    // сразу входим созданным аккаунтом
    const login = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.email, password: form.password }),
    });
    setBusy(false);
    if (login.ok) {
      setDone(true);
      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 1200);
    } else {
      setError("Администратор создан, но вход не удался. Войдите на /auth.");
    }
  };

  return (
    <div className="container-page py-10">
      <div className="card mx-auto max-w-[560px] p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Icon name="shield" size={24} />
        </div>
        <h1 className="mt-3 text-[22px] font-extrabold tracking-[-.02em]">Первый администратор</h1>
        <p className="mt-1 text-[12.5px] text-ink-2">
          Доступно только пока в системе нет ни одного администратора. После создания страница вернёт ошибку —
          это защита от подмены владельца.
        </p>

        {done ? (
          <div className="mt-4 rounded-xl bg-[#E8F7EE] p-4 text-[13px] text-good">
            Администратор создан. Перенаправляем в панель…
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 grid gap-2.5">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-ink-3">Код первичной настройки</span>
              <input
                value={form.token}
                onChange={(e) => setForm((f) => ({ ...f, token: e.target.value }))}
                placeholder="PLAYEROK-SETUP или BOOTSTRAP_TOKEN"
                className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
                autoComplete="off"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-ink-3">E-mail администратора</span>
              <input
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                type="email"
                className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
                autoComplete="username"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-ink-3">Пароль (минимум 12 символов)</span>
              <input
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                type="text"
                className="h-10 w-full rounded-lg border border-line px-3 font-mono text-[13px] outline-none focus:border-brand-400"
                autoComplete="new-password"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase text-ink-3">Имя</span>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400"
              />
            </label>
            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-bad">{error}</div>}
            <button type="submit" disabled={busy} className="btn btn-primary h-11 text-[13.5px] disabled:opacity-60">
              {busy ? "Создаём…" : "Создать администратора и войти"}
            </button>
            <Link href="/auth" className="text-center text-[12px] font-semibold text-brand-600">У меня уже есть аккаунт</Link>
          </form>
        )}

        <div className="mt-4 rounded-xl bg-soft p-3 text-[11.5px] text-ink-2">
          <b className="text-ink">Для продакшена:</b> задайте в окружении `BOOTSTRAP_TOKEN` и
          `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (постоянная БД). В демо-стенде код
          первичной настройки по умолчанию — <code className="rounded bg-white px-1">PLAYEROK-SETUP</code>.
        </div>
      </div>
    </div>
  );
}
