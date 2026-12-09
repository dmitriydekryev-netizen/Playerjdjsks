import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { id, now, pushAudit, read, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const seller = url.searchParams.get("seller");
    const listings = await read((db) =>
      db.listings.filter((l) => (seller ? l.sellerId === seller : l.status === "active"))
    );
    return NextResponse.json({ ok: true, listings });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "listing"), 20, 60_000)) throw new DomainError(429, "Слишком много запросов");
    const user = await requireUser("seller");
    const data = await body<{
      title?: string;
      appSlug?: string;
      categorySlug?: string;
      price?: number;
      quantity?: number;
      description?: string;
    }>(req);
    const title = (data.title || "").trim();
    const price = Math.round(Number(data.price || 0));
    const quantity = Math.round(Number(data.quantity || 0));
    if (title.length < 6) throw new DomainError(400, "Название должно быть не короче 6 символов");
    if (price < 10 || price > 500_000) throw new DomainError(400, "Цена должна быть от 10 до 500 000 ₽");
    if (quantity < 1 || quantity > 999) throw new DomainError(400, "Количество — от 1 до 999");

    const listing = await transaction((db) => {
      const item = {
        id: id("lst"),
        sellerId: user.id,
        title: title.slice(0, 120),
        appSlug: (data.appSlug || "other").slice(0, 40),
        categorySlug: (data.categorySlug || "other").slice(0, 40),
        price,
        quantity,
        description: (data.description || "").slice(0, 4000),
        status: "active" as const,
        createdAt: now(),
      };
      db.listings.push(item);
      pushAudit(db, user.id, "listing.create", item.id, { price, quantity });
      return item;
    });
    return NextResponse.json({ ok: true, listing });
  } catch (e) {
    return jsonError(e);
  }
}
