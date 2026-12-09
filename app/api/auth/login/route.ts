import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { createSession, publicUser, sessionCookie, verifyPassword } from "@/lib/server/auth";
import { transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "login"), 12, 60_000)) throw new DomainError(429, "Слишком много попыток входа, подождите минуту");
    const { email, password } = await body<{ email?: string; password?: string }>(req);
    const mail = (email || "").trim().toLowerCase();

    const result = await transaction((db) => {
      const user = db.users.find((u) => u.email === mail);
      // одинаковый ответ, чтобы не раскрывать существование аккаунта
      if (!user || !verifyPassword(password || "", user)) throw new DomainError(401, "Неверный e-mail или пароль");
      if (user.blocked) throw new DomainError(403, "Аккаунт заблокирован");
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
