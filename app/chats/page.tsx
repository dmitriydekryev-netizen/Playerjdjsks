"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";
import { Bubble } from "@/components/Bubble";
import { SELLERS } from "@/lib/catalog";

export default function ChatsPage() {
  const { ready, state, sendMessage, sendSupport } = useStore();
  const [active, setActive] = useState<string>("support");
  const [msg, setMsg] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const orders = state.orders;

  const conversations = [
    { id: "support", title: "Поддержка Playerok", sub: "Отвечаем в течение 5 минут", online: true, initial: "P", color: ["#1a4ff0", "#5b8dff"], system: true },
    ...orders.map((o) => {
      const sellerSlug = o.items[0]?.sellerSlug ?? "";
      const seller = SELLERS.find((s) => s.slug === sellerSlug);
      return {
        id: o.id,
        title: seller?.name ?? sellerSlug,
        sub: `Заказ ${o.number} · ${o.items[0]?.title ?? ""}`,
        online: seller?.online ?? false,
        initial: (seller?.name ?? "S").slice(0, 1),
        color: seller?.color ?? (["#111", "#444"] as [string, string]),
        system: false,
      };
    }),
  ];

  const current = conversations.find((c) => c.id === active) ?? conversations[0];
  const order = orders.find((o) => o.id === active);
  const messages = active === "support" ? state.supportMessages : order?.messages ?? [];

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, active]);

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Чаты</h1>
      <div className="card mt-3 overflow-hidden grid md:grid-cols-[320px_1fr] h-[calc(100vh-220px)] min-h-[460px]">
        <div className="border-r border-line overflow-auto">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`w-full text-left p-3 flex items-center gap-2.5 border-b border-line transition ${active === c.id ? "bg-brand-50/60" : "hover:bg-soft"}`}
            >
              <span className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0" style={{ background: `linear-gradient(145deg, ${c.color[0]}, ${c.color[1]})` }}>
                {c.initial}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-bold truncate">{c.title}</span>
                  {c.online && <span className="w-1.5 h-1.5 rounded-full bg-good shrink-0" />}
                </div>
                <div className="text-[11.5px] text-ink-3 truncate">{c.sub}</div>
              </div>
            </button>
          ))}
          {orders.length === 0 && (
            <div className="p-4 text-[12px] text-ink-3">
              После покупки здесь появятся чаты с продавцами. Пока можно написать в поддержку.
            </div>
          )}
        </div>

        <div className="flex flex-col min-h-0">
          <div className="px-4 py-3 border-b border-line flex items-center gap-2">
            <span className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold" style={{ background: `linear-gradient(145deg, ${current.color[0]}, ${current.color[1]})` }}>{current.initial}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[13.5px] font-bold">{current.title}</div>
              <div className="text-[11px] text-ink-3 truncate">{current.sub}</div>
            </div>
            {order && <Link href="/orders" className="text-[11.5px] font-semibold text-brand-600">К заказу</Link>}
          </div>

          <div ref={boxRef} className="flex-1 overflow-auto p-4 space-y-2 bg-[#fbfcfe]">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-soft flex items-center justify-center text-ink-3"><Icon name="chat" size={26} /></div>
                <div className="mt-3 text-[14px] font-bold">Начните диалог</div>
                <p className="text-[12px] text-ink-2 mt-1 max-w-[280px]">Задайте вопрос о товаре, оплате или проблеме с заказом — ответим быстро.</p>
              </div>
            )}
            {messages.map((m) => <Bubble key={m.id} m={m} />)}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (active === "support") sendSupport(msg);
              else sendMessage(active, msg);
              setMsg("");
            }}
            className="p-3 border-t border-line flex gap-2"
          >
            <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Напишите сообщение…" className="flex-1 h-11 rounded-xl border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
            <button type="submit" className="w-11 h-11 rounded-xl bg-brand-500 text-white flex items-center justify-center hover:bg-brand-600"><Icon name="send" size={17} /></button>
          </form>
        </div>
      </div>
    </div>
  );
}
