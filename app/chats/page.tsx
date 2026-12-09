"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";
import { Bubble } from "@/components/Bubble";
import { SELLERS, formatNumber } from "@/lib/catalog";
import { useSession } from "@/lib/session";
import ServerChats from "@/components/ServerChats";

type Conv = {
  id: string;
  title: string;
  sub: string;
  online: boolean;
  initial: string;
  color: [string, string];
  unread: number;
  at: number;
  kind: "support" | "order" | "seller";
  href?: string;
};

export default function ChatsPage() {
  const { ready, state, sendMessage, sendSupport, sendSellerMessage, markNotificationsRead, pushToast } = useStore();
  const [active, setActive] = useState<string>("support");
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const [mobileList, setMobileList] = useState(true);
  const session = useSession();
  const boxRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const conversations = useMemo<Conv[]>(() => {
    const list: Conv[] = [
      {
        id: "support",
        title: "Поддержка Playerok",
        sub: "Отвечаем в течение 5 минут · 24/7",
        online: true,
        initial: "P",
        color: ["#1a4ff0", "#5b8dff"],
        unread: 0,
        at: state.supportMessages.at(-1)?.at ?? 0,
        kind: "support",
      },
    ];
    state.orders.forEach((o) => {
      const sellerSlug = o.items[0]?.sellerSlug ?? "";
      const seller = SELLERS.find((s) => s.slug === sellerSlug);
      list.push({
        id: o.id,
        title: seller?.name ?? sellerSlug,
        sub: `Заказ ${o.number} · ${o.items[0]?.title ?? ""}`,
        online: seller?.online ?? false,
        initial: (seller?.name ?? "S").slice(0, 1).toUpperCase(),
        color: seller?.color ?? (["#111", "#444"] as [string, string]),
        unread: 0,
        at: o.messages.at(-1)?.at ?? o.createdAt,
        kind: "order",
        href: "/orders",
      });
    });
    Object.entries(state.sellerChats).forEach(([slug, msgs]) => {
      if (!msgs.length) return;
      const seller = SELLERS.find((s) => s.slug === slug);
      list.push({
        id: `seller:${slug}`,
        title: seller?.name ?? slug,
        sub: "Диалог о товаре",
        online: seller?.online ?? true,
        initial: (seller?.name ?? slug).slice(0, 1).toUpperCase(),
        color: seller?.color ?? (["#0f172a", "#475569"] as [string, string]),
        unread: Math.max(0, msgs.filter((m) => m.role === "seller").length - 1),
        at: msgs.at(-1)?.at ?? 0,
        kind: "seller",
        href: `/profile/${slug}/products`,
      });
    });
    return list.sort((a, b) => (b.kind === "support" ? 1 : 0) - (a.kind === "support" ? 1 : 0) || b.at - a.at);
  }, [state.orders, state.supportMessages, state.sellerChats]);

  const current = conversations.find((c) => c.id === active) ?? conversations[0];
  const order = state.orders.find((o) => o.id === active);
  const messages =
    active === "support"
      ? state.supportMessages
      : active.startsWith("seller:")
        ? state.sellerChats[active.slice(7)] ?? []
        : order?.messages ?? [];

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, active]);

  useEffect(() => {
    markNotificationsRead();
  }, [markNotificationsRead]);

  const send = () => {
    const text = file ? `${msg}${msg ? "\n" : ""}📎 ${file}` : msg;
    if (!text.trim()) return;
    if (active === "support") sendSupport(text);
    else if (active.startsWith("seller:")) sendSellerMessage(active.slice(7), text);
    else sendMessage(active, text);
    setMsg("");
    setFile(null);
  };

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  return (
    <div className="container-page pt-4 sm:pt-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[22px] font-extrabold tracking-[-.02em] sm:text-[26px]">Чаты</h1>
        <Link href="/help" className="text-[12px] font-semibold text-brand-600 hover:underline">Правила общения</Link>
      </div>

      {session.serverUser ? (
        <ServerChats userId={session.serverUser.id} />
      ) : (
        <div className="card mt-3 p-4 text-[12.5px] text-ink-2">
          <Link href="/auth" className="font-bold text-brand-600">Войдите</Link>, чтобы вести диалоги с поддержкой и продавцами — они сохраняются на сервере.
        </div>
      )}

      <div className="card mt-4 overflow-hidden md:grid md:grid-cols-[320px_1fr] md:h-[calc(100vh-210px)] md:min-h-[520px]">
        {/* list */}
        <div className={`${mobileList ? "block" : "hidden"} md:block md:border-r md:border-line md:overflow-auto`}>
          <div className="border-b border-line p-2">
            <div className="flex items-center gap-2 rounded-xl bg-soft px-3">
              <Icon name="search" size={15} className="text-ink-3" />
              <input placeholder="Поиск по чатам" className="h-9 w-full bg-transparent text-[12.5px] outline-none" />
            </div>
          </div>
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setActive(c.id);
                setMobileList(false);
              }}
              className={`flex w-full items-center gap-2.5 border-b border-line p-3 text-left transition ${active === c.id ? "bg-brand-50/60" : "hover:bg-soft"}`}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white"
                style={{ background: `linear-gradient(145deg, ${c.color[0]}, ${c.color[1]})` }}
              >
                {c.initial}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-bold">{c.title}</span>
                  {c.online && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-good" />}
                  <span className="ml-auto shrink-0 text-[10.5px] text-ink-3">
                    {c.at ? new Date(c.at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) : ""}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="truncate text-[11.5px] text-ink-3">{c.sub}</span>
                  {c.unread > 0 && (
                    <span className="ml-auto flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                      {c.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
          <div className="p-3 text-[11.5px] text-ink-3">
            После покупки здесь появляется чат заказа с продавцом. Открыть диалог можно со страницы товара.
          </div>
        </div>

        {/* thread */}
        <div className={`${mobileList ? "hidden" : "flex"} min-h-[440px] flex-col md:flex`}>
          <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
            <button onClick={() => setMobileList(true)} className="rounded-lg p-1 text-ink-2 hover:bg-soft md:hidden" aria-label="К списку чатов">
              <Icon name="chevron-left" size={18} />
            </button>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold text-white"
              style={{ background: `linear-gradient(145deg, ${current.color[0]}, ${current.color[1]})` }}
            >
              {current.initial}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold">{current.title}</div>
              <div className="truncate text-[11px] text-ink-3">{current.online ? "онлайн · отвечает быстро" : current.sub}</div>
            </div>
            {order && <Link href="/orders" className="rounded-lg bg-soft px-2 py-1 text-[11.5px] font-semibold text-brand-600">К заказу</Link>}
            {current.kind === "seller" && current.href && (
              <Link href={current.href} className="rounded-lg bg-soft px-2 py-1 text-[11.5px] font-semibold text-brand-600">Профиль</Link>
            )}
          </div>

          <div ref={boxRef} className="flex-1 space-y-2 overflow-auto bg-[#fbfcfe] p-3 sm:p-4">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-ink-3"><Icon name="chat" size={26} /></div>
                <div className="mt-3 text-[14px] font-bold">Начните диалог</div>
                <p className="mt-1 max-w-[280px] text-[12px] text-ink-2">
                  Задайте вопрос о товаре, оплате или проблеме с заказом — ответим быстро.
                </p>
              </div>
            )}
            {messages.map((m) => <Bubble key={m.id} m={m} />)}
          </div>

          {file && (
            <div className="flex items-center gap-2 border-t border-line bg-soft px-3 py-1.5 text-[11.5px]">
              <Icon name="image" size={14} className="text-brand-600" /> {file}
              <button onClick={() => setFile(null)} className="ml-auto text-ink-3" aria-label="Убрать файл"><Icon name="close" size={13} /></button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-end gap-2 border-t border-line p-2.5"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                // безопасность: ограничение типа и размера вложения (серверная проверка — при загрузке в БД)
                const allowed = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
                if (!allowed.includes(f.type)) return pushToast("Можно прикреплять только PNG, JPEG, WebP и PDF", "err");
                if (f.size > 5 * 1024 * 1024) return pushToast("Файл больше 5 МБ", "err");
                setFile(f.name);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-ink-2 hover:bg-line"
              aria-label="Прикрепить файл"
            >
              <Icon name="image" size={18} />
            </button>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Напишите сообщение…"
              className="max-h-[110px] min-h-[40px] flex-1 resize-none rounded-xl border border-line px-3 py-2.5 text-[13px] outline-none focus:border-brand-400"
            />
            <button type="submit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white hover:bg-brand-600" aria-label="Отправить">
              <Icon name="send" size={17} />
            </button>
          </form>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-ink-3">
        {`Всего диалогов: ${formatNumber(conversations.length)} · общение вне площадки не защищено гарантом сделки`}
      </p>
    </div>
  );
}
