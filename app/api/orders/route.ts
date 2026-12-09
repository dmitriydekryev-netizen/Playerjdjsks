import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { createCatalogOrder, createOrder } from "@/lib/server/market";
import { read } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const orders = await read((db) =>
      db.orders.filter((o) => o.buyerId === user.id || o.sellerId === user.id)
    );
    return NextResponse.json({ ok: true, orders });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(clientKey(req, "order"), 60, 60_000)) throw new DomainError(429, "Слишком много запросов");
    const user = await requireUser();
    const data = await body<{ listingId?: string; slug?: string; qty?: number; method?: string; idempotencyKey?: string; promoCode?: string }>(req);
    if (!data.listingId && !data.slug) throw new DomainError(400, "Не указан товар");
    const common = {
      buyerId: user.id,
      qty: Number(data.qty || 1),
      paymentMethod: (data.method || "balance").slice(0, 40),
      idempotencyKey: data.idempotencyKey?.slice(0, 80) || null,
      promoCode: data.promoCode?.slice(0, 24) || null,
    };
    const order = data.slug
      ? await createCatalogOrder({ ...common, slug: data.slug })
      : await createOrder({ ...common, listingId: data.listingId as string });
    return NextResponse.json({ ok: true, order });
  } catch (e) {
    return jsonError(e);
  }
}
