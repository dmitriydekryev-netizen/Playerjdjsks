/** Пароли, сессии и проверка прав — только на сервере. */

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { read, transaction, type DB, type Role, type Session, type User } from "./store";

export const SESSION_COOKIE = "playerok_session";
const TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 дней

// scrypt из стандартной библиотеки — без внешних зависимостей
export function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return { hash, salt };
}

export function verifyPassword(password: string, user: User): boolean {
  const { hash } = hashPassword(password, user.salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(user.passwordHash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function createSession(db: DB, userId: string, userAgent = ""): Session {
  const session: Session = {
    token: crypto.randomBytes(32).toString("base64url"),
    userId,
    expiresAt: Date.now() + TTL_MS,
    userAgent: userAgent.slice(0, 200),
  };
  db.sessions = db.sessions.filter((s) => s.expiresAt > Date.now());
  db.sessions.push(session);
  return session;
}

export const ROLE_RANK: Record<Role, number> = { user: 0, seller: 1, moderator: 2, admin: 3 };

export type AuthUser = Pick<User, "id" | "email" | "name" | "role" | "balance" | "held" | "blocked">;

export function publicUser(u: User): AuthUser {
  return { id: u.id, email: u.email, name: u.name, role: u.role, balance: u.balance, held: u.held, blocked: u.blocked };
}

/** Текущий пользователь из cookie сессии. */
export async function currentUser(): Promise<AuthUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return read((db) => {
    const session = db.sessions.find((s) => s.token === token && s.expiresAt > Date.now());
    if (!session) return null;
    const user = db.users.find((u) => u.id === session.userId);
    if (!user || user.blocked) return null;
    return publicUser(user);
  });
}

/** Требовать авторизацию (и минимальную роль). Бросает AuthError. */
export class AuthError extends Error {
  constructor(public status: 401 | 403, message: string) {
    super(message);
  }
}

export async function requireUser(minRole: Role = "user"): Promise<AuthUser> {
  const user = await currentUser();
  if (!user) throw new AuthError(401, "Требуется авторизация");
  if (ROLE_RANK[user.role] < ROLE_RANK[minRole]) throw new AuthError(403, "Недостаточно прав");
  return user;
}

/** Установить cookie сессии (вызывается только из Route Handler). */
export function sessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(TTL_MS / 1000),
  };
}

export async function touchSession(token: string, extend = false) {
  if (!extend) return;
  await transaction((db) => {
    const s = db.sessions.find((x) => x.token === token);
    if (s) s.expiresAt = Date.now() + TTL_MS;
  });
}
