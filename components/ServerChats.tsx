"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const yest = new Date(Date.now() - 86_400_000);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(d, today)) return "Сегодня";
  if (same(d, yest)) return "Вчера";
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "long" });
};

/** Список диалогов: время справа сверху, превью серым, бейдж непрочитанных. */
function Row({
  title,
  preview,
  at,
  unread,
  avatar,
  active,
  onClick,
}: {
  title: string;
  preview: string;
  at: string | null;
  unread: number;
  avatar: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition ${
        active ? "bg-brand-50" : "hover:bg-soft"
      }`}
    >
      <span className="shrink-0">{avatar}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-[13.5px] font-semibold text-ink">{title}</span>
          {at && <span className="ml-auto shrink-0 text-[11px] text-ink-3">{clock(at)}</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <span className="truncate text-[12px] text-ink-3">{preview}</span>
          {unread > 0 && (
            <span className="ml-auto flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-brand-500 px-1 text-[10.5px] font-bold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

export default function ServerChats({ userId }: { userId: string }) {
  const { pushToast, state } = useStore();
  const params = useSearchParams();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<{ name: string; type: string; size: number } | null>(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState("");
  const [showListMobile, setShowListMobile] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeThread = threads.find((t) => t.id === active) ?? null;

  const loadThreads = useCallback(async () => {
    const res = await fetch("/api/chat/threads", { cache: "no-store" });
    const json = await res.json();
    if (!json.ok) return;
    setThreads(json.threads as Thread[]);
    setLoading(false);
    return json.threads as Thread[];
  }, []);

  const loadMessages = useCallback(async (threadId: string) => {
    const res = await fetch(`/api/chat/threads/${encodeURIComponent(threadId)}/messages`, { cache: "no-store" });
    const json = await res.json();
    if (!json.ok) return;
    setMessages(json.messages as Message[]);
  }, []);

  /* открытие по ссылке /chats?thread=... (из заказа или страницы товара) */
  useEffect(() => {
    (async () => {
      const list = await loadThreads();
      const wanted = params.get("thread");
      if (wanted) {
        setActive(decodeURIComponent(wanted));
        setShowListMobile(false);
      } else if (list?.length) {
        setActive((prev) => prev ?? null);
      }
    })();
  }, [loadThreads, params]);

  useEffect(() => {
    if (!active) return;
    void loadMessages(active);
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void loadMessages(active);
      void loadThreads();
    }, 4000);
    return () => clearInterval(timer);
  }, [active, loadMessages, loadThreads]);

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, active]);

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
    setMenuOpen(false);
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
    setMenuOpen(false);
  };

  /** «Уведомления» — первый закреплённый пункт списка, как на Playerok. */
  const notificationsPreview = state.notifications[0];
  const filtered = useMemo(
    () => threads.filter((t) => (search ? t.subject.toLowerCase().includes(search.toLowerCase()) : true)),
    [threads, search]
  );
  const unreadNotifications = state.notifications.filter((n) => !n.read).length;

  const avatarFor = (t: Thread) => {
    if (t.kind === "support") {
      return (
        <span className="flex h-10 w-10 items-center justify-center rounded-full gradient-hero text-[15px] font-black text-white">
          P
        </span>
      );
    }
    return (
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[14px] font-black text-white">
        {(t.subject || "S").slice(-2, -1) || "S"}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="card mt-4 grid gap-2 p-4 md:grid-cols-[340px_1fr]">
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-14 w-full rounded-xl" />
          ))}
        </div>
        <div className="skeleton hidden h-[420px] rounded-xl md:block" />
      </div>
    );
  }

  return (
    <div className="card mt-4 overflow-hidden md:grid md:h-[calc(100vh-220px)] md:min-h-[560px] md:grid-cols-[340px_1fr]">
      {/* ─── список диалогов ─── */}
      <div
        className={`${showListMobile ? "block" : "hidden"} border-line md:block md:border-r md:overflow-hidden md:flex md:flex-col`}
      >
        <div className="flex h-[52px] items-center gap-2 border-b border-line px-3">
          <span className="text-[15px] font-extrabold tracking-[-.01em]">Чаты</span>
          {threads.some((t) => t.unread > 0) && (
            <span className="rounded-full bg-brand-500 px-1.5 text-[10.5px] font-bold text-white">
              {threads.reduce((a, t) => a + t.unread, 0)}
            </span>
          )}
        </div>
        <div className="border-b border-line p-2">
          <div className="flex h-9 items-center gap-2 rounded-full bg-soft px-3">
            <Icon name="search" size={15} className="text-ink-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по чатам"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none"
              aria-label="Поиск по чатам"
            />
          </div>
        </div>

        <div className="md:flex-1 md:overflow-auto">
          {/* Закреплённые системные диалоги */}
          <Link
            href="/profile?tab=notifications"
            className="flex w-full items-center gap-2.5 border-b border-line px-3 py-2.5 text-left transition hover:bg-soft"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-brand-600">
              <Icon name="bell" size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2">
                <span className="text-[13.5px] font-semibold">Уведомления</span>
                {notificationsPreview && (
                  <span className="ml-auto shrink-0 text-[11px] text-ink-3">{clock(new Date(notificationsPreview.at).toISOString())}</span>
                )}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5">
                <span className="truncate text-[12px] text-ink-3">
                  {notificationsPreview ? notificationsPreview.title : "Здесь появятся статусы заказов и ответы поддержки"}
                </span>
                {unreadNotifications > 0 && (
                  <span className="ml-auto flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10.5px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </span>
            </span>
          </Link>

          {filtered.map((t) => (
            <div key={t.id} className="border-b border-line last:border-b-0">
              <Row
                title={t.subject}
                preview={
                  t.lastMessage
                    ? `${t.lastMessage.authorId === userId ? "Вы: " : ""}${t.lastMessage.body.slice(0, 70)}`
                    : "Задать вопрос"
                }
                at={t.lastMessage?.at ?? null}
                unread={t.unread}
                avatar={avatarFor(t)}
                active={active === t.id}
                onClick={() => {
                  setActive(t.id);
                  setShowListMobile(false);
                }}
              />
            </div>
          ))}

          {filtered.length === 0 && threads.length > 0 && (
            <div className="p-6 text-center text-[12px] text-ink-3">Ничего не найдено по запросу «{search}»</div>
          )}
        </div>
      </div>

      {/* ─── переписка ─── */}
      <div className={`${showListMobile ? "hidden" : "flex"} min-h-[420px] flex-col md:flex md:min-h-0`}>
        {!activeThread ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-soft text-ink-3">
              <Icon name="chat" size={28} />
            </div>
            <div className="text-[13.5px] font-semibold text-ink-2">Выберите диалог для переписки</div>
            <div className="max-w-[320px] text-[12px] text-ink-3">
              Поддержка отвечает круглосуточно, а чат заказа связывает вас с продавцом.
            </div>
            <button
              onClick={() => {
                const support = threads.find((t) => t.kind === "support");
                if (support) {
                  setActive(support.id);
                  setShowListMobile(false);
                }
              }}
              className="btn btn-outline mt-2 h-9 px-4 text-[12.5px]"
            >
              Написать в поддержку
            </button>
          </div>
        ) : (
          <>
            {/* шапка диалога */}
            <div className="flex h-[52px] items-center gap-2 border-b border-line px-2.5 sm:px-3">
              <button
                onClick={() => setShowListMobile(true)}
                className="-ml-1 flex h-8 w-8 items-center justify-center rounded-full text-ink-2 hover:bg-soft md:hidden"
                aria-label="Назад к списку"
              >
                <Icon name="chevron-left" size={20} />
              </button>
              <span className="hidden sm:block">{avatarFor(activeThread)}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13.5px] font-bold">
                  {activeThread.subject}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-ink-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-good" />
                  {activeThread.kind === "support" ? "онлайн · отвечаем за 5 минут" : "онлайн · продавец на связи"}
                </div>
              </div>
              {activeThread.orderId && (
                <Link href="/orders" className="hidden rounded-lg px-2 py-1 text-[11.5px] font-semibold text-brand-600 hover:bg-soft sm:block">
                  К заказу
                </Link>
              )}
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink-2 hover:bg-soft"
                  aria-label="Действия с диалогом"
                  aria-expanded={menuOpen}
                >
                  <Icon name="more" size={18} />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-9 z-20 w-[200px] overflow-hidden rounded-xl border border-line bg-white py-1 shadow-xl fade-up">
                    <button
                      onClick={() => void toggleBlock()}
                      className="block w-full px-3 py-2 text-left text-[12.5px] hover:bg-soft"
                    >
                      {activeThread.blocked ? "Разблокировать диалог" : "Заблокировать диалог"}
                    </button>
                    <button
                      onClick={() => {
                        setReportOpen(true);
                        setMenuOpen(false);
                      }}
                      className="block w-full px-3 py-2 text-left text-[12.5px] text-bad hover:bg-soft"
                    >
                      Пожаловаться
                    </button>
                  </div>
                )}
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
                  <button
                    onClick={() => void report()}
                    disabled={reportText.trim().length < 10}
                    className="btn btn-primary h-8 px-3 text-[11.5px] disabled:opacity-60"
                  >
                    Отправить
                  </button>
                  <button onClick={() => setReportOpen(false)} className="btn btn-ghost h-8 px-3 text-[11.5px]">
                    Отмена
                  </button>
                </div>
              </div>
            )}

            {/* лента сообщений */}
            <div ref={boxRef} className="flex-1 space-y-1 overflow-auto bg-soft/40 px-2.5 py-3 sm:px-4">
              {messages.map((m, i) => {
                const mine = m.authorId === userId;
                const support = m.authorId === "support";
                const prev = messages[i - 1];
                const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
                const sameAuthor = prev && prev.authorId === m.authorId && !newDay;
                return (
                  <div key={m.id}>
                    {newDay && (
                      <div className="my-3 flex justify-center">
                        <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-semibold text-ink-3 shadow-sm">
                          {dayLabel(m.createdAt)}
                        </span>
                      </div>
                    )}
                    <div className={`flex items-end gap-1.5 ${mine ? "justify-end" : "justify-start"} ${sameAuthor ? "mt-0.5" : "mt-2"}`}>
                      {!mine && (
                        <span className={`w-7 shrink-0 ${sameAuthor ? "opacity-0" : ""}`}>
                          {support ? (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full gradient-hero text-[11px] font-black text-white">
                              P
                            </span>
                          ) : (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-black text-white">
                              {(activeThread.subject || "S").slice(-2, -1) || "S"}
                            </span>
                          )}
                        </span>
                      )}
                      <div
                        className={`max-w-[78%] rounded-2xl px-3 py-2 text-[13px] shadow-sm sm:max-w-[70%] ${
                          mine
                            ? "rounded-br-md bg-brand-500 text-white"
                            : "rounded-bl-md bg-white text-ink"
                        }`}
                      >
                        {!mine && !sameAuthor && (
                          <div className="mb-0.5 text-[10.5px] font-bold text-brand-600">
                            {support ? "Поддержка Playerok" : "Продавец"}
                          </div>
                        )}
                        <div className="whitespace-pre-wrap break-words">{m.body}</div>
                        {m.attachment && (
                          <div className={`mt-1 flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] ${mine ? "bg-white/20" : "bg-soft"}`}>
                            <Icon name="paperclip" size={12} /> {m.attachment.name}
                          </div>
                        )}
                        <div className={`mt-0.5 text-right text-[10px] ${mine ? "text-white/70" : "text-ink-3"}`}>
                          {clock(m.createdAt)}
                          {mine && m.readBy.length > 1 && <span className="ml-1">✓✓</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {messages.length === 0 && (
                <div className="py-10 text-center text-[12.5px] text-ink-3">Напишите первое сообщение — ответим быстро</div>
              )}
            </div>

            {/* поле ввода */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
              className="flex items-end gap-1.5 border-t border-line bg-white p-2 pb-[max(8px,env(safe-area-inset-bottom))]"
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
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-soft"
                aria-label="Прикрепить файл"
              >
                <Icon name="paperclip" size={19} />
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
                placeholder={activeThread.blocked ? "Диалог заблокирован" : "Сообщение"}
                disabled={activeThread.blocked}
                className="max-h-28 min-h-[38px] flex-1 resize-none rounded-2xl border border-line px-3 py-2 text-[13px] outline-none focus:border-brand-400 disabled:bg-soft"
              />
              <button
                type="submit"
                disabled={sending || activeThread.blocked || (!text.trim() && !file)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
                aria-label="Отправить"
              >
                <Icon name="send" size={17} />
              </button>
            </form>
            {file && (
              <div className="flex items-center gap-2 border-t border-line bg-white px-3 py-1.5 text-[11px] text-ink-2">
                <Icon name="paperclip" size={12} /> {file.name}
                <button onClick={() => setFile(null)} className="ml-auto font-semibold text-bad">
                  Удалить
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
