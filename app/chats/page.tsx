"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { Icon } from "@/lib/icons";
import ServerChats from "@/components/ServerChats";

export default function ChatsPage() {
  const { ready, markNotificationsRead } = useStore();
  const session = useSession();

  useEffect(() => {
    markNotificationsRead();
  }, [markNotificationsRead]);

  if (!ready || session.loading) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-[520px] space-y-3">
          <div className="skeleton h-6 w-32" />
          <div className="skeleton h-[320px] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (session.serverUser) {
    return (
      <div className="container-page pt-3 sm:pt-4">
        <ServerChats userId={session.serverUser.id} />
      </div>
    );
  }

  return (
    <div className="container-page pt-4 sm:pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[22px] font-extrabold tracking-[-.02em] sm:text-[26px]">Чаты</h1>
        <div className="flex items-center gap-3">
          <Link href="/orders" className="text-[12px] font-semibold text-ink-2 hover:text-brand-600">Мои заказы</Link>
          <Link href="/help" className="text-[12px] font-semibold text-brand-600 hover:underline">Правила общения</Link>
        </div>
      </div>
      <p className="mt-0.5 text-[12.5px] text-ink-2">
        Диалоги с поддержкой и продавцами сохраняются на сервере: история, вложения, статус прочтения.
      </p>

      <div className="card mt-4 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-600">
            <Icon name="chat" size={26} />
          </div>
          <h2 className="mt-3 text-[17px] font-extrabold">Войдите, чтобы открыть чаты</h2>
          <p className="mx-auto mt-1 max-w-[420px] text-[12.5px] text-ink-2">
            Поддержка отвечает 24/7, а чат заказа связывает вас с продавцом: там же приходит товар и решаются споры.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/auth" className="btn btn-primary h-10 px-5 text-[13px]">Войти или зарегистрироваться</Link>
            <Link href="/help" className="btn btn-outline h-10 px-4 text-[13px]">Частые вопросы</Link>
          </div>
          <div className="mx-auto mt-5 grid max-w-[560px] gap-2 text-left sm:grid-cols-3">
            {[
              { i: "shield" as const, t: "Безопасно", d: "Общение внутри площадки защищено гарантом" },
              { i: "history" as const, t: "История", d: "Переписка хранится и доступна по заказу" },
              { i: "image" as const, t: "Файлы", d: "PNG, JPEG, WebP и PDF до 5 МБ" },
            ].map((x) => (
              <div key={x.t} className="card p-3">
                <Icon name={x.i} size={18} className="text-brand-600" />
                <div className="mt-1.5 text-[12.5px] font-bold">{x.t}</div>
                <div className="text-[11.5px] text-ink-3">{x.d}</div>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
}
