import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { pushAudit, read, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("seller");
    const { id } = await ctx.params;
    const data = await body<{ price?: number; quantity?: number; status?: "active" | "paused"; title?: string; description?: string }>(req);
    const listing = await transaction((db) => {
      const item = db.listings.find((l) => l.id === id);
      if (!item) throw new DomainError(404, "Объявление не найдено");
      const staff = user.role === "admin" || user.role === "moderator";
      if (item.sellerId !== user.id && !staff) throw new DomainError(403, "Это не ваше объявление");
      if (data.price !== undefined) {
        const price = Math.round(Number(data.price));
        if (!Number.isFinite(price) || price < 10 || price > 500_000) throw new DomainError(400, "Цена должна быть от 10 до 500 000 ₽");
        item.price = price;
      }
      if (data.quantity !== undefined) {
        const qty = Math.round(Number(data.quantity));
        if (!Number.isFinite(qty) || qty < 0 || qty > 999) throw new DomainError(400, "Количество — от 0 до 999");
        item.quantity = qty;
      }
      if (data.status === "active" || data.status === "paused") item.status = data.status;
      if (data.title && data.title.trim().length >= 6) item.title = data.title.trim().slice(0, 120);
      if (data.description !== undefined) item.description = data.description.slice(0, 4000);
      pushAudit(db, user.id, "listing.update", item.id, data as Record<string, unknown>);
      return item;
    });
    return NextResponse.json({ ok: true, listing });
  } catch (e) {
    return jsonError(e);
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser("seller");
    const { id } = await ctx.params;
    await transaction((db) => {
      const item = db.listings.find((l) => l.id === id);
      if (!item) throw new DomainError(404, "Объявление не найдено");
      const staff = user.role === "admin" || user.role === "moderator";
      if (item.sellerId !== user.id && !staff) throw new DomainError(403, "Это не ваше объявление");
      db.listings = db.listings.filter((l) => l.id !== id);
      pushAudit(db, user.id, "listing.delete", id);
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return jsonError(e);
  }
}
