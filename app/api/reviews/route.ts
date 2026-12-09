import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { id, now, pushAudit, read, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const sellerId = url.searchParams.get("sellerId");
    const reviews = await read((db) =>
      db.reviews.filter((r) => r.status === "published" && (sellerId ? r.sellerId === sellerId : true)).slice(0, 50)
    );
    return NextResponse.json({ ok: true, reviews });
  } catch (e) {
    return jsonError(e);
  }
}

/** Отзыв можно оставить только по завершённому заказу, где пользователь — покупатель. */
export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "review"), 20, 60_000)) throw new DomainError(429, "Слишком много запросов");
    const user = await requireUser();
    const { orderId, rating, text } = await body<{ orderId?: string; rating?: number; text?: string }>(req);
    const stars = Math.round(Number(rating || 0));
    if (!orderId) throw new DomainError(400, "Не указан заказ");
    if (stars < 1 || stars > 5) throw new DomainError(400, "Оценка — от 1 до 5");
    const body_text = (text || "").trim();
    if (body_text.length < 5 || body_text.length > 2000) throw new DomainError(400, "Отзыв — от 5 до 2000 символов");

    const review = await transaction((db) => {
      const order = db.orders.find((o) => o.id === orderId);
      if (!order) throw new DomainError(404, "Заказ не найден");
      if (order.buyerId !== user.id) throw new DomainError(403, "Отзыв может оставить только покупатель");
      if (order.status !== "completed") throw new DomainError(409, "Отзыв доступен после завершения заказа");
      if (db.reviews.some((r) => r.orderId === orderId)) throw new DomainError(409, "Отзыв по этому заказу уже оставлен");
      const item = {
        id: id("rev"),
        orderId,
        authorId: user.id,
        sellerId: order.sellerId,
        rating: stars,
        text: body_text,
        status: "published" as const,
        createdAt: now(),
      };
      db.reviews.unshift(item);
      pushAudit(db, user.id, "review.create", item.id, { orderId, rating: stars });
      return item;
    });
    return NextResponse.json({ ok: true, review });
  } catch (e) {
    return jsonError(e);
  }
}
