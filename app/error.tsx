"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[error]", error);
  }, [error]);

  return (
    <div className="container-page py-16">
      <div className="card mx-auto max-w-[520px] p-6 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-[24px]">⚠️</div>
        <h1 className="mt-3 text-[20px] font-extrabold">Не удалось загрузить страницу</h1>
        <p className="mt-1 text-[13px] text-ink-2">
          Ошибка записана в журнал. Повторите попытку — данные не потеряются.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button onClick={() => reset()} className="btn btn-primary h-10 px-5 text-[13px]">Повторить</button>
          <Link href="/" className="btn btn-outline h-10 px-4 text-[13px]">На главную</Link>
          <Link href="/chats" className="btn btn-ghost h-10 px-4 text-[13px]">Поддержка</Link>
        </div>
      </div>
    </div>
  );
}
