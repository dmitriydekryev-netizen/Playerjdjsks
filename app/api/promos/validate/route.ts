import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { transaction } from "@/lib/server/store";
import { ensureDefaultPromos } from "@/lib/server/promos";
import { DomainError } from "@/lib/server/market";

/** Проверка промокода на сервере: лимиты, срок и минимальная сумма. */
export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "promo"), 30, 60_000)) throw new DomainError(429, "Слишком много попыток");
    await requireUser();
    const { code, amount } = await body<{ code?: string; amount?: number }>(req);
    const normalized = (code || "").trim().toUpperCase();
    const sum = Math.round(Number(amount || 0));
    if (!normalized) throw new DomainError(400, "Введите промокод");
    const promo = await transaction((db) => {
      ensureDefaultPromos(db);
      return db.promos.find((p) => p.code === normalized);
    });
    if (!promo || !promo.active) throw new DomainError(404, "Промокод не найден");
    if (promo.used >= promo.usageLimit) throw new DomainError(409, "Лимит использований промокода исчерпан");
    if (sum < promo.minAmount) throw new DomainError(400, `Промокод действует от ${promo.minAmount} ₽`);
    const discount = promo.kind === "percent" ? Math.round((sum * promo.value) / 100) : Math.min(promo.value, sum);
    return NextResponse.json({ ok: true, code: promo.code, discount });
  } catch (e) {
    return jsonError(e);
  }
}
