import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { completeOrder, markDelivered, openDispute, refundOrder } from "@/lib/server/market";
import { read } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const order = await read((db) => db.orders.find((o) => o.id === id));
    if (!order) throw new DomainError(404, "Заказ не найден");
    const staff = user.role === "admin" || user.role === "moderator";
    if (order.buyerId !== user.id && order.sellerId !== user.id && !staff) {
      throw new DomainError(403, "Нет доступа к заказу");
    }
    return NextResponse.json({ ok: true, order });
  } catch (e) {
    return jsonError(e);
  }
}

/**
 * Изменение статуса заказа. Действие проверяется на сервере по роли пользователя:
 *  deliver — продавец, complete/refund/dispute — покупатель, staff — модерация.
 */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const data = await body<{ action?: string; reason?: string }>(req);
    switch (data.action) {
      case "deliver":
        return NextResponse.json({ ok: true, order: await markDelivered(id, user.id) });
      case "complete":
        return NextResponse.json({ ok: true, order: await completeOrder(id, user.id) });
      case "refund":
        return NextResponse.json({ ok: true, order: await refundOrder(id, user.id, (data.reason || "отмена заказа").slice(0, 300)) });
      case "dispute":
        return NextResponse.json({ ok: true, order: await openDispute(id, user.id, data.reason || "") });
      default:
        throw new DomainError(400, "Неизвестное действие");
    }
  } catch (e) {
    return jsonError(e);
  }
}
