import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { topUp } from "@/lib/server/market";
import { DomainError } from "@/lib/server/market";

/**
 * Пополнение баланса.
 *
 * Режимы:
 *  1. PAYMENT_PROVIDER + ключи заданы → создаём платёж в официальном API провайдера,
 *     баланс зачисляется ТОЛЬКО вебхуком (/api/payments/webhook) после проверки подписи.
 *  2. Ключей нет, но включён демо-режим (PLAYEROK_DEMO_TOPUP !== "0") → зачисляем
 *     «демо-пополнение» и явно помечаем операцию в истории, чтобы её нельзя было
 *     принять за реальный платёж.
 *  3. Ключей нет и демо отключено → 503 со списком требуемых переменных окружения.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "topup"), 10, 60_000)) throw new DomainError(429, "Слишком много запросов");
    const user = await requireUser();
    const { amount, demo } = await body<{ amount?: number; demo?: boolean }>(req);
    const sum = Math.round(Number(amount || 0));
    if (!Number.isFinite(sum) || sum < 100 || sum > 100_000) throw new DomainError(400, "Сумма пополнения — от 100 до 100 000 ₽");

    const provider = process.env.PAYMENT_PROVIDER;
    const providerReady = Boolean(provider && process.env[`${provider.toUpperCase()}_SECRET_KEY`]);

    if (providerReady) {
      return NextResponse.json(
        {
          ok: false,
          providerRedirect: `/api/payments/${(provider ?? "yookassa").toLowerCase()}`,
          error: "Создайте платёж через /api/payments/yookassa — баланс зачислится после подтверждения провайдера.",
        },
        { status: 202 }
      );
    }

    const demoAllowed = process.env.PLAYEROK_DEMO_TOPUP !== "0";
    if (!demo || !demoAllowed) {
      return NextResponse.json(
        {
          ok: false,
          requiresProvider: true,
          error:
            "Реальные онлайн-платежи не подключены. Требуются: PAYMENT_PROVIDER, <PROVIDER>_SHOP_ID, " +
            "<PROVIDER>_SECRET_KEY, <PROVIDER>_WEBHOOK_SECRET. Демо-пополнение отключено.",
        },
        { status: 503 }
      );
    }

    const balance = await topUp(user.id, sum, "Демо-пополнение (реальный платёж не проводился)");
    return NextResponse.json({ ok: true, balance, sandbox: true });
  } catch (e) {
    return jsonError(e);
  }
}
