"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem("playerok-cookie-ok")) setTimeout(() => setShow(true), 1200);
  }, []);
  if (!show) return null;
  return (
    <div className="fixed z-[70] bottom-16 md:bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[560px] fade-up">
      <div className="rounded-2xl border border-line bg-white shadow-2xl p-3.5 flex items-center gap-3">
        <div className="text-[11.5px] text-ink-2 leading-snug">
          Мы используем cookie-файлы, чтобы улучшить работу сайта.{" "}
          <Link href="/privacy" className="text-brand-600 font-semibold">Подробнее</Link>
        </div>
        <button
          onClick={() => {
            localStorage.setItem("playerok-cookie-ok", "1");
            setShow(false);
          }}
          className="btn btn-primary h-9 px-4 text-[12.5px] shrink-0"
        >
          ОК
        </button>
      </div>
    </div>
  );
}
