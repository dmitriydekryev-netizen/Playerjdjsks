/** Серверные чаты: треды, сообщения, прочитанность, блокировка, привязка к заказу. */

import { id, now, pushAudit, read, transaction, type ChatThread, type DB } from "./store";
import { DomainError } from "./market";

export const SUPPORT_THREAD_PREFIX = "support:";

function threadOrThrow(db: DB, threadId: string): ChatThread {
  const thread = db.threads.find((t) => t.id === threadId);
  if (!thread) throw new DomainError(404, "Диалог не найден");
  return thread;
}

function assertParticipant(thread: ChatThread, userId: string) {
  if (!thread.participants.includes(userId)) throw new DomainError(403, "Нет доступа к диалогу");
}

/** Личный тред поддержки — создаётся при первом обращении. */
export async function ensureSupportThread(userId: string): Promise<ChatThread> {
  return transaction((db) => {
    const existing = db.threads.find((t) => t.kind === "support" && t.participants.includes(userId));
    if (existing) return existing;
    const thread: ChatThread = {
      id: `${SUPPORT_THREAD_PREFIX}${userId}`,
      kind: "support",
      orderId: null,
      participants: [userId],
      subject: "Поддержка Playerok",
      blockedBy: [],
      createdAt: now(),
      updatedAt: now(),
    };
    db.threads.unshift(thread);
    db.messages.push({
      id: id("msg"),
      threadId: thread.id,
      authorId: "support",
      body: "Здравствуйте! Это поддержка Playerok. Опишите вопрос — ответим в течение 5 минут. Средства по сделкам защищены гарантом.",
      attachment: null,
      readBy: [],
      createdAt: now(),
    });
    return thread;
  });
}

/** Тред по заказу: покупатель и продавец. */
export async function ensureOrderThread(orderId: string, actorId: string): Promise<ChatThread> {
  return transaction((db) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) throw new DomainError(404, "Заказ не найден");
    if (order.buyerId !== actorId && order.sellerId !== actorId) throw new DomainError(403, "Нет доступа к заказу");
    const existing = db.threads.find((t) => t.kind === "order" && t.orderId === orderId);
    if (existing) return existing;
    const thread: ChatThread = {
      id: `order:${orderId}`,
      kind: "order",
      orderId,
      participants: [order.buyerId, order.sellerId],
      subject: `Заказ ${order.id.slice(-8)}`,
      blockedBy: [],
      createdAt: now(),
      updatedAt: now(),
    };
    db.threads.unshift(thread);
    return thread;
  });
}

export type ThreadView = {
  id: string;
  kind: ChatThread["kind"];
  subject: string;
  orderId: string | null;
  unread: number;
  blocked: boolean;
  lastMessage: { body: string; at: string; authorId: string } | null;
  updatedAt: string;
};

/** Список диалогов пользователя с счётчиками непрочитанных. */
export async function listThreads(userId: string): Promise<ThreadView[]> {
  await ensureSupportThread(userId);
  return read((db) => {
    const threads = db.threads.filter((t) => t.participants.includes(userId));
    const views = threads.map((t) => {
      const msgs = db.messages.filter((m) => m.threadId === t.id);
      const last = msgs.at(-1);
      return {
        id: t.id,
        kind: t.kind,
        subject: t.subject,
        orderId: t.orderId,
        unread: msgs.filter((m) => m.authorId !== userId && !m.readBy.includes(userId)).length,
        blocked: t.blockedBy.includes(userId),
        lastMessage: last ? { body: last.body, at: last.createdAt, authorId: last.authorId } : null,
        updatedAt: t.updatedAt,
      };
    });
    return views.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  });
}

export async function listMessages(threadId: string, userId: string, sinceIso?: string | null) {
  return transaction((db) => {
    const thread = threadOrThrow(db, threadId);
    assertParticipant(thread, userId);
    const all = db.messages.filter((m) => m.threadId === threadId);
    // отметка о прочтении при открытии диалога
    for (const m of all) {
      if (m.authorId !== userId && !m.readBy.includes(userId)) m.readBy.push(userId);
    }
    const filtered = sinceIso ? all.filter((m) => m.createdAt > sinceIso) : all;
    return { thread, messages: filtered };
  });
}

/**
 * Отправка сообщения. Пока участники появляются только в личных тредах,
 * роль «поддержка» отвечает автоматически; блокировка закрывает отправку.
 */
export async function sendMessage(input: {
  threadId: string;
  userId: string;
  body: string;
  attachment?: { name: string; type: string; size: number } | null;
}) {
  const text = input.body.trim();
  if (text.length === 0 && !input.attachment) throw new DomainError(400, "Пустое сообщение");
  if (text.length > 2000) throw new DomainError(400, "Сообщение длиннее 2000 символов");
  if (input.attachment) {
    const allowed = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
    if (!allowed.includes(input.attachment.type)) throw new DomainError(400, "Недопустимый тип файла");
    if (input.attachment.size > 5 * 1024 * 1024) throw new DomainError(400, "Файл больше 5 МБ");
  }

  const message = await transaction((db) => {
    const thread = threadOrThrow(db, input.threadId);
    assertParticipant(thread, input.userId);
    if (thread.blockedBy.includes(input.userId)) throw new DomainError(403, "Диалог заблокирован");
    const item = {
      id: id("msg"),
      threadId: thread.id,
      authorId: input.userId,
      body: text,
      attachment: input.attachment ?? null,
      readBy: [input.userId],
      createdAt: now(),
    };
    db.messages.push(item);
    thread.updatedAt = item.createdAt;
    pushAudit(db, input.userId, "chat.message", thread.id);
    return { item, kind: thread.kind };
  });

  // автоответ поддержки — обычное сообщение в том же треде
  if (message.kind === "support") {
    await transaction((db) => {
      const thread = db.threads.find((t) => t.id === input.threadId);
      if (!thread) return;
      db.messages.push({
        id: id("msg"),
        threadId: thread.id,
        authorId: "support",
        body: "Спасибо, обращение принято. Проверю детали по заказу и вернусь с ответом в течение 5 минут. Если проблема с товаром — откройте спор в заказе, деньги останутся в эскроу до решения.",
        attachment: null,
        readBy: [],
        createdAt: now(),
      });
      thread.updatedAt = now();
    });
  }
  return message.item;
}

/** Блокировка/разблокировка диалога участником (например, против спама). */
export async function setThreadBlocked(threadId: string, userId: string, blocked: boolean) {
  return transaction((db) => {
    const thread = threadOrThrow(db, threadId);
    assertParticipant(thread, userId);
    thread.blockedBy = blocked
      ? Array.from(new Set([...thread.blockedBy, userId]))
      : thread.blockedBy.filter((u) => u !== userId);
    pushAudit(db, userId, blocked ? "chat.block" : "chat.unblock", threadId);
    return thread;
  });
}

/** Жалоба на диалог — уходит в модерацию с указанием треда. */
export async function reportThread(threadId: string, userId: string, reason: string) {
  const text = reason.trim();
  if (text.length < 10) throw new DomainError(400, "Опишите причину жалобы (минимум 10 символов)");
  return transaction((db) => {
    const thread = threadOrThrow(db, threadId);
    assertParticipant(thread, userId);
    const report = {
      id: id("rpt"),
      target: `chat:${threadId}`,
      kind: "chat" as const,
      reason: text.slice(0, 1000),
      authorId: userId,
      status: "open" as const,
      createdAt: now(),
    };
    db.reports.unshift(report);
    pushAudit(db, userId, "report.chat", report.id, { threadId });
    return report;
  });
}
