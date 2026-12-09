"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";
import { useStore } from "@/lib/store";

type Thread = {
  id: string;
  kind: "order" | "support" | "seller";
  subject: string;
  orderId: string | null;
  unread: number;
  blocked: boolean;
  lastMessage: { body: string; at: string; authorId: string } | null;
  updatedAt: string;
};

type Message = {
  id: string;
  threadId: string;
  authorId: string;
  body: string;
  attachment: { name: string; type: string; size: number } | null;
  readBy: string[];
  createdAt: string;
};

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

/**
 * Серверные чаты: диалоги в БД, прочитанность, вложения, блокировка и жалобы.
 * Realtime — опросом раз в 4 секунды (без внешнего WebSocket-провайдера).
 */
export default function ServerChats({ userId }: { userId: string }) {
  const { pushToast } = useStore();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; type: string; size: number } | null>(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeThread = threads.find((t) => t.id === active) ?? null;

  const loadThreads = useCallback(async () => {
    const res = await fetch("/api/chat/threads", { cache: "no-store" });
    const json = await res.json();
    if (!json.ok) return;
    setThreads(json.threads as Thread[]);
    setActive((prev) => prev ?? (json.threads[0]?.id ?? null));
    setLoading(false);
  }, []);

  const loadMessages = useCallback(async (threadId: string) => {
    const res = await fetch(`/api/chat/threads/${encodeURIComponent(threadId)}/messages`, { cache: "no-store" });
    const json = await res.json();
    if (!json.ok) return;
    setMessages(json.messages as Message[]);
  }, []);

  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (!active) return;
    void loadMessages(active);
    void loadThreads();
    const timer = setInterval(() => {
      // не опрашиваем, если вкладка скрыта
      if (document.visibilityState !== "visible") return;
      void loadMessages(active);
      void loadThreads();
    }, 4000);
    return () => clearInterval(timer);
  }, [active, loadMessages, loadThreads]);

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const send = async () => {
    if (!active) return;
    if (!text.trim() && !file) return;
    setSending(true);
    const res = await fetch(`/api/chat/threads/${encodeURIComponent(active)}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text, attachment: file }),
    });
    const json = await res.json();
    setSending(false);
    if (!json.ok) return pushToast(json.error || "Не удалось отправить сообщение", "err");
    setText("");
    setFile(null);
    await loadMessages(active);
    await loadThreads();
  };

  const toggleBlock = async () => {
    if (!activeThread) return;
    const res = await fetch(`/api/chat/threads/${encodeURIComponent(activeThread.id)}/block`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocked: !activeThread.blocked }),
    });
    const json = await res.json();
    if (!json.ok) return pushToast(json.error, "err");
    pushToast(activeThread.blocked ? "Диалог разблокирован" : "Диалог заблокирован", "info");
    await loadThreads();
  };

  const report = async () => {
    if (!activeThread) return;
    const res = await fetch(`/api/chat/threads/${encodeURIComponent(activeThread.id)}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reportText }),
    });
    const json = await res.json();
    if (!json.ok) return pushToast(json.error, "err");
    pushToast(`Жалоба отправлена в модерацию · №${String(json.ticket).slice(-6)}`);
    setReportOpen(false);
    setReportText("");
  };

  if (loading) return <div className="card mt-4 p-5 text-[12.5px] text-ink-3">Загружаем диалоги с сервера…</div>;

  return (
    <section className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[15px] font-extrabold">Диалоги с сервера</h2>
        <span className="rounded-md bg-[#E8F7EE] px-2 py-0.5 text-[10.5px] font-bold text-good">сохраняются в БД</span>
        <Link href="/help" className="ml-auto text-[11.5px] font-semibold text-brand-600">Правила общения</Link>
      </div>

      <div className="card mt-2 overflow-hidden md:grid md:grid-cols-[300px_1fr] md:h-[520px]">
        <div className="border-b border-line md:border-b-0 md:border-r md:overflow-auto">
          {threads.length === 0 && <div className="p-4 text-[12.5px] text-ink-2">Диалогов пока нет.</div>}
          {threads.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`flex w-full items-start gap-2 border-b border-line p-2.5 text-left last:border-b-0 hover:bg-soft ${active === t.id ? "bg-soft" : ""}`}
            >
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-black text-white ${t.kind === "support" ? "gradient-hero" : "bg-ink"}`}>
                {t.kind === "support" ? "P" : "S"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[12.5px] font-bold">{t.subject}</span>
                  {t.unread > 0 && <span className="ml-auto rounded-full bg-brand-500 px-1.5 text-[10px] font-bold text-white">{t.unread}</span>}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-ink-3">
                  {t.lastMessage ? `${t.lastMessage.authorId === userId ? "Вы: " : ""}${t.lastMessage.body.slice(0, 60)}` : "Нет сообщений"}
                </span>
                <span className="block text-[10px] text-ink-3">{t.lastMessage ? time(t.lastMessage.at) : ""}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="flex min-h-[380px] flex-col md:min-h-0">
          {!activeThread ? (
            <div className="flex flex-1 items-center justify-center text-[12.5px] text-ink-3">Выберите диалог</div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 border-b border-line bg-soft px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-good" />
                <span className="text-[12.5px] font-bold">{activeThread.subject}</span>
                {activeThread.orderId && (
                  <Link href="/orders" className="text-[11px] font-semibold text-brand-600">К заказу</Link>
                )}
                <div className="ml-auto flex gap-1">
                  <button onClick={() => void toggleBlock()} className="rounded-lg px-2 py-1 text-[11px] font-semibold text-ink-2 hover:bg-line">
                    {activeThread.blocked ? "Разблокировать" : "Заблокировать"}
                  </button>
                  <button onClick={() => setReportOpen((v) => !v)} className="rounded-lg px-2 py-1 text-[11px] font-semibold text-bad hover:bg-line">Жалоба</button>
                </div>
              </div>

              {reportOpen && (
                <div className="border-b border-line p-2.5">
                  <textarea
                    value={reportText}
                    onChange={(e) => setReportText(e.target.value)}
                    placeholder="Что не так в этом диалоге?"
                    className="h-16 w-full rounded-lg border border-line p-2 text-[12px] outline-none focus:border-brand-400"
                  />
                  <div className="mt-1.5 flex gap-1.5">
                    <button onClick={() => void report()} disabled={reportText.trim().length < 10} className="btn btn-primary h-8 px-3 text-[11.5px] disabled:opacity-60">Отправить</button>
                    <button onClick={() => setReportOpen(false)} className="btn btn-ghost h-8 px-3 text-[11.5px]">Отмена</button>
                  </div>
                </div>
              )}

              <div ref={boxRef} className="flex-1 space-y-2 overflow-auto p-3">
                {messages.map((m) => {
                  const mine = m.authorId === userId;
                  const support = m.authorId === "support";
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-[12.5px] ${mine ? "bg-brand-500 text-white" : support ? "bg-[#EEF4FF] text-ink" : "bg-soft text-ink"}`}>
                        {!mine && <div className="mb-0.5 text-[10.5px] font-bold opacity-70">{support ? "Поддержка Playerok" : "Продавец"}</div>}
                        <div className="whitespace-pre-wrap break-words">{m.body}</div>
                        {m.attachment && (
                          <div className="mt-1 flex items-center gap-1.5 rounded-lg bg-black/10 px-2 py-1 text-[11px]">
                            <Icon name="image" size={12} /> {m.attachment.name}
                          </div>
                        )}
                        <div className={`mt-0.5 text-[10px] ${mine ? "text-white/70" : "text-ink-3"}`}>{time(m.createdAt)}</div>
                      </div>
                    </div>
                  );
                })}
                {messages.length === 0 && <div className="py-6 text-center text-[12px] text-ink-3">Напишите первое сообщение</div>}
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); void send(); }}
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
                    const allowed = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
                    if (!allowed.includes(f.type)) return pushToast("Можно прикреплять только PNG, JPEG, WebP и PDF", "err");
                    if (f.size > 5 * 1024 * 1024) return pushToast("Файл больше 5 МБ", "err");
                    setFile({ name: f.name, type: f.type, size: f.size });
                    e.target.value = "";
                  }}
                />
                <button type="button" onClick={() => fileRef.current?.click()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-soft text-ink-2 hover:bg-line" aria-label="Прикрепить файл">
                  <Icon name="image" size={18} />
                </button>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send();
                    }
                  }}
                  rows={1}
                  placeholder={activeThread.blocked ? "Диалог заблокирован" : "Сообщение…"}
                  disabled={activeThread.blocked}
                  className="max-h-24 min-h-[40px] flex-1 resize-none rounded-xl border border-line px-3 py-2 text-[13px] outline-none focus:border-brand-400 disabled:bg-soft"
                />
                <button type="submit" disabled={sending || activeThread.blocked} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white disabled:opacity-60" aria-label="Отправить">
                  <Icon name="send" size={16} />
                </button>
              </form>
              {file && (
                <div className="flex items-center gap-2 border-t border-line px-3 py-1.5 text-[11px] text-ink-2">
                  <Icon name="image" size={12} /> {file.name}
                  <button onClick={() => setFile(null)} className="ml-auto font-semibold text-bad">Удалить</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
