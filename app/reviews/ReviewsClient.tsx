"use client";

import Link from "next/link";
import { useState } from "react";
import { SELLERS, formatNumber, reviewsFor } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Icon, Stars } from "@/lib/icons";

export function ReviewsClient() {
  const { state, ready } = useStore();
  const [filter, setFilter] = useState<"all" | "5" | "4" | "mine">("all");
  const [q, setQ] = useState("");

  const mine = state.reviews.map((r) => ({
    id: r.id,
    author: r.author,
    rating: r.rating,
    text: r.text,
    date: new Date(r.at).toLocaleDateString("ru-RU"),
    sellerSlug: r.sellerSlug,
  }));
  const all = [...mine, ...SELLERS.flatMap((s) => reviewsFor(s.slug, 3))];
  const shown = all.filter((r) => {
    if (filter === "mine") return mine.some((m) => m.id === r.id);
    if (filter === "5") return r.rating === 5;
    if (filter === "4") return r.rating === 4;
    return true;
  }).filter((r) => (q.trim() ? `${r.text} ${r.author}`.toLowerCase().includes(q.trim().toLowerCase()) : true));

  const avg = all.length ? all.reduce((a, r) => a + r.rating, 0) / all.length : 4.9;

  return (
    <>
      <div className="grid sm:grid-cols-3 gap-3 mt-4">
        {[
          { l: "Средний рейтинг", v: avg.toFixed(1), s: "из 5" },
          { l: "Отзывов", v: formatNumber(all.length), s: "за всё время" },
          { l: "Сделок", v: formatNumber(SELLERS.reduce((a, b) => a + b.sales, 0)), s: "проведено" },
        ].map((x) => (
          <div key={x.l} className="card p-4">
            <div className="text-[11px] uppercase font-bold text-ink-3">{x.l}</div>
            <div className="text-[24px] font-extrabold">{x.v} <span className="text-[12px] font-semibold text-ink-3">{x.s}</span></div>
          </div>
        ))}
      </div>

      <div className="card p-3 mt-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Icon name="search" size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Поиск по отзывам"
            className="w-full h-9 rounded-lg border border-line pl-8 pr-2.5 text-[12.5px] outline-none focus:border-brand-400"
          />
        </div>
        {[
          { id: "all" as const, label: "Все" },
          { id: "5" as const, label: "5 звёзд" },
          { id: "4" as const, label: "4 звезды" },
          { id: "mine" as const, label: `Мои${mine.length ? ` (${mine.length})` : ""}` },
        ].map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} className={`chip ${filter === f.id ? "chip-active" : ""}`}>{f.label}</button>
        ))}
      </div>

      <div className="mt-3 space-y-2">
        {!ready && <div className="text-center text-ink-3 py-8 text-[13px]">Загрузка…</div>}
        {ready && shown.length === 0 && (
          <div className="card p-8 text-center text-[13px] text-ink-2">
            Отзывов по этому фильтру нет. Оставьте свой — он появится здесь.
          </div>
        )}
        {shown.map((r) => (
          <div key={r.id} className="card p-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-[12px]">{r.author.slice(0, 1)}</span>
              <div className="flex-1">
                <div className="text-[13px] font-bold">{r.author}</div>
                <div className="text-[11px] text-ink-3">{r.date} · продавец <Link href={`/profile/${r.sellerSlug}/products`} className="text-brand-600">{r.sellerSlug}</Link></div>
              </div>
              <Stars value={r.rating} size={12} />
            </div>
            <p className="mt-2 text-[13px] text-ink-2">{r.text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
