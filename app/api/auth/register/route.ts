import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { createSession, hashPassword, publicUser, sessionCookie } from "@/lib/server/auth";
import { id, now, pushAudit, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "register"), 10, 60_000)) throw new DomainError(429, "Слишком много попыток, попробуйте позже");
    const data = await body<{ email?: string; password?: string; name?: string }>(req);
    const email = (data.email || "").trim().toLowerCase();
    const name = (data.name || "").trim();
    const password = data.password || "";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) throw new DomainError(400, "Некорректный e-mail");
    if (password.length < 8) throw new DomainError(400, "Пароль должен быть не короче 8 символов");
    if (name.length < 2) throw new DomainError(400, "Никнейм слишком короткий");

    const { hash, salt } = hashPassword(password);
    const result = await transaction((db) => {
      if (db.users.some((u) => u.email === email)) throw new DomainError(409, "Пользователь с таким e-mail уже зарегистрирован");
      const user = {
        id: id("usr"),
        email,
        name: name.slice(0, 40),
        role: "user" as const,
        passwordHash: hash,
        salt,
        balance: 0,
        held: 0,
        blocked: false,
        createdAt: now(),
      };
      db.users.push(user);
      pushAudit(db, user.id, "auth.register", user.id);
      const session = createSession(db, user.id, req.headers.get("user-agent") || "");
      return { user: publicUser(user), token: session.token };
    });

    const res = NextResponse.json({ ok: true, user: result.user });
    res.cookies.set(sessionCookie(result.token));
    return res;
  } catch (e) {
    return jsonError(e);
  }
}
