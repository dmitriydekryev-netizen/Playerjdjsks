import { NextResponse } from "next/server";
import { jsonError } from "@/lib/server/http";
import { topUp } from "@/lib/server/market";
import { transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

/**
 * Вебхук платёжной системы (ЮKassa).
 * Защита: проверка секретного пути/подписи (YOOKASSA_WEBHOOK_SECRET) и идемпотентность
 * по external id — повторное уведомление не зачислит деньги дважды.
 */
export async function POST(req: Request) {
  try {
    const secret = process.env.YOOKASSA_WEBHOOK_SECRET;
    if (!secret) throw new DomainError(503, "Вебхук отключён: не задан YOOKASSA_WEBHOOK_SECRET");
    const provided = req.headers.get("x-webhook-secret") || "";
    if (provided !== secret) throw new DomainError(403, "Неверный подпись вебхука");

    const payload = (await req.json()) as {
      event?: string;
      object?: { id?: string; status?: string; amount?: { value?: string }; metadata?: { userId?: string; paymentId?: string } };
    };
    if (payload.event !== "payment.succeeded") return NextResponse.json({ ok: true, ignored: true });
    const object = payload.object;
    const userId = object?.metadata?.userId;
    const amount = Math.round(Number(object?.amount?.value || 0));
    const externalId = object?.id;
    if (!userId || !externalId || !(amount > 0)) throw new DomainError(400, "Некорректное уведомление");

    const fresh = await transaction((db) => {
      const seen = db.ledger.some((l) => l.note.includes(`(${externalId})`));
      if (seen) return false;
      return true;
    });
    if (fresh) await topUp(userId, amount, "Оплата картой через ЮKassa", externalId);
    return NextResponse.json({ ok: true, duplicate: !fresh });
  } catch (e) {
    return jsonError(e);
  }
}
