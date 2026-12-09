"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Глобальный обработчик падений рендера: вместо белого экрана — понятный fallback. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[global-error]", error);
  }, [error]);

  return (
    <html lang="ru">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#F7F8FA", color: "#12192B" }}>
        <main style={{ maxWidth: 520, margin: "0 auto", padding: "80px 20px", textAlign: "center" }}>
          <div style={{ fontSize: 40 }}>⚠️</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginTop: 8 }}>Что-то пошло не так</h1>
          <p style={{ fontSize: 14, color: "#5B647A", marginTop: 6 }}>
            Мы записали ошибку. Попробуйте обновить страницу — данные корзины и заказов не потеряются.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
            <button
              onClick={() => reset()}
              style={{ height: 42, padding: "0 18px", borderRadius: 10, border: 0, background: "#7C3AED", color: "#fff", fontWeight: 700, cursor: "pointer" }}
            >
              Повторить
            </button>
            <Link
              href="/"
              style={{ height: 42, display: "inline-flex", alignItems: "center", padding: "0 18px", borderRadius: 10, border: "1px solid #E3E6ED", color: "#12192B", fontWeight: 700, textDecoration: "none" }}
            >
              На главную
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
