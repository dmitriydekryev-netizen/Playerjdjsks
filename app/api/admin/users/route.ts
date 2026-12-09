import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { pushAudit, transaction, type Role } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    const actor = await requireUser("admin");
    const { userId, action, role } = await body<{ userId?: string; action?: "block" | "unblock" | "role"; role?: Role }>(req);
    if (!userId) throw new DomainError(400, "Не указан пользователь");
    const user = await transaction((db) => {
      const target = db.users.find((u) => u.id === userId);
      if (!target) throw new DomainError(404, "Пользователь не найден");
      if (target.id === actor.id && (action === "block" || action === "role")) {
        throw new DomainError(400, "Нельзя изменить собственный доступ");
      }
      if (action === "block") target.blocked = true;
      if (action === "unblock") target.blocked = false;
      if (action === "role") {
        if (!role || !["user", "seller", "moderator", "admin"].includes(role)) throw new DomainError(400, "Неизвестная роль");
        target.role = role;
      }
      if (target.blocked) db.sessions = db.sessions.filter((s) => s.userId !== target.id);
      pushAudit(db, actor.id, `user.${action}`, target.id, { role });
      return { id: target.id, role: target.role, blocked: target.blocked };
    });
    return NextResponse.json({ ok: true, user });
  } catch (e) {
    return jsonError(e);
  }
}
