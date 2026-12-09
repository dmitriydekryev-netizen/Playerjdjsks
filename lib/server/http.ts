import { NextResponse } from "next/server";
import { AuthError } from "./auth";
import { DomainError } from "./market";

export function jsonError(e: unknown) {
  if (e instanceof AuthError) return NextResponse.json({ ok: false, error: e.message }, { status: e.status });
  if (e instanceof DomainError) return NextResponse.json({ ok: false, error: e.message }, { status: e.status });
  const message = e instanceof Error ? e.message : "Внутренняя ошибка";
  console.error("[api]", e);
  // отсутствие серверного хранилища — не ошибка кода, а незаполненная конфигурация
  if (/хранилище не настроено/i.test(message)) {
    return NextResponse.json({ ok: false, error: message, requiresStorage: true, docs: "/storage-required" }, { status: 503 });
  }
  return NextResponse.json({ ok: false, error: message }, { status: 500 });
}

/** Простой in-memory rate limit для API (на инстанс). */
const buckets = new Map<string, { n: number; ts: number }>();

export function rateLimit(key: string, limit = 30, windowMs = 60_000): boolean {
  const nowMs = Date.now();
  const b = buckets.get(key);
  if (!b || nowMs - b.ts > windowMs) {
    buckets.set(key, { n: 1, ts: nowMs });
    return true;
  }
  if (b.n >= limit) return false;
  b.n += 1;
  return true;
}

export function clientKey(req: Request, scope: string): string {
  const fwd = req.headers.get("x-forwarded-for") || "local";
  return `${scope}:${fwd.split(",")[0].trim()}`;
}

export const noStore = { "Cache-Control": "no-store" } as const;

export async function body<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new DomainError(400, "Некорректный JSON в запросе");
  }
}
