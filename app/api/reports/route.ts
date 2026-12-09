import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { id, now, pushAudit, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

/** Жалоба на товар, чат или пользователя — уходит в модерацию. */
export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "report"), 10, 60_000)) throw new DomainError(429, "Слишком много заявок, попробуйте позже");
    const user = await currentUser();
    const { target, kind, reason } = await body<{ target?: string; kind?: "listing" | "chat" | "user" | "review"; reason?: string }>(req);
    if (!target) throw new DomainError(400, "Не указан объект жалобы");
    if (!kind || !["listing", "chat", "user", "review"].includes(kind)) throw new DomainError(400, "Неверный тип жалобы");
    const text = (reason || "").trim();
    if (text.length < 10 || text.length > 1000) throw new DomainError(400, "Опишите причину жалобы (10–1000 символов)");

    const report = await transaction((db) => {
      const item = {
        id: id("rpt"),
        target: target.slice(0, 200),
        kind,
        reason: text,
        authorId: user?.id ?? null,
        status: "open" as const,
        createdAt: now(),
      };
      db.reports.unshift(item);
      pushAudit(db, user?.id ?? null, "report.create", item.id, { kind, target });
      return item;
    });
    return NextResponse.json({ ok: true, report, ticket: report.id });
  } catch (e) {
    return jsonError(e);
  }
}
