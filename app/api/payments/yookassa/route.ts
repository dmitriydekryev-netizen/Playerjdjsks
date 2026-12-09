import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { id, now, pushAudit, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

/**
 * Создание платежа в ЮKassa (официальный API v3).
 * Требуются переменные окружения: YOOKASSA_SHOP_ID, YOOKASSA_SECRET_KEY,
 * NEXT_PUBLIC_SITE_URL, YOOKASSA_WEBHOOK_SECRET (для проверки вебхука).
 * Пока ключей нет — возвращаем 503 с точным перечнем.
 */
export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "pay"), 10, 60_000)) throw new DomainError(429, "Слишком много запросов");
    const user = await requireUser();
    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secret = process.env.YOOKASSA_SECRET_KEY;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (!shopId || !secret || !site) {
      return NextResponse.json(
        {
          ok: false,
          requiresProvider: true,
          error: "ЮKassa не настроена. Нужны YOOKASSA_SHOP_ID, YOOKASSA_SECRET_KEY, NEXT_PUBLIC_SITE_URL.",
        },
        { status: 503 }
      );
    }
    const { amount } = await body<{ amount?: number }>(req);
    const sum = Math.round(Number(amount || 0));
    if (!Number.isFinite(sum) || sum < 100 || sum > 100_000) throw new DomainError(400, "Сумма — от 100 до 100 000 ₽");

    // локальная запись платежа: средства зачисляются только вебхуком
    const paymentId = id("pmt");
    await transaction((db) => {
      (db.counters as Record<string, number>)[paymentId] = sum;
      pushAudit(db, user.id, "payment.create", paymentId, { amount: sum, provider: "yookassa", at: now() });
    });

    const auth = Buffer.from(`${shopId}:${secret}`).toString("base64");
    const res = await fetch("https://api.yookassa.ru/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Idempotence-Key": paymentId,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: { value: sum.toFixed(2), currency: "RUB" },
        capture: true,
        confirmation: { type: "redirect", return_url: `${site}/wallet?paid=${paymentId}` },
        description: `Пополнение баланса Playerok (${paymentId})`,
        metadata: { userId: user.id, paymentId },
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new DomainError(502, json?.description || "Платёжная система вернула ошибку");
    return NextResponse.json({ ok: true, confirmationUrl: json.confirmation?.confirmation_url, paymentId, externalId: json.id });
  } catch (e) {
    return jsonError(e);
  }
}
