import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { hashPassword } from "@/lib/server/auth";
import { id, now, pushAudit, read, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

/**
 * Первичное создание администратора.
 * Разрешено только если в БД ещё нет ни одного пользователя-админа
 * и передан корректный BOOTSTRAP_TOKEN из окружения.
 */
export async function POST(req: Request) {
  try {
    const expected = process.env.BOOTSTRAP_TOKEN;
    if (!expected) throw new DomainError(503, "BOOTSTRAP_TOKEN не задан в окружении — первичная инициализация отключена");
    const { token, email, password, name } = await body<{ token?: string; email?: string; password?: string; name?: string }>(req);
    if (token !== expected) throw new DomainError(403, "Неверный bootstrap-токен");
    const exists = await read((db) => db.users.some((u) => u.role === "admin"));
    if (exists) throw new DomainError(409, "Администратор уже создан");
    const mail = (email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(mail)) throw new DomainError(400, "Некорректный e-mail");
    if ((password || "").length < 12) throw new DomainError(400, "Пароль администратора — минимум 12 символов");
    const { hash, salt } = hashPassword(password || "");
    const user = await transaction((db) => {
      const admin = {
        id: id("usr"),
        email: mail,
        name: (name || "Admin").slice(0, 40),
        role: "admin" as const,
        passwordHash: hash,
        salt,
        balance: 0,
        held: 0,
        blocked: false,
        createdAt: now(),
      };
      db.users.push(admin);
      pushAudit(db, admin.id, "admin.bootstrap", admin.id);
      return { id: admin.id, email: admin.email };
    });
    return NextResponse.json({ ok: true, user });
  } catch (e) {
    return jsonError(e);
  }
}
