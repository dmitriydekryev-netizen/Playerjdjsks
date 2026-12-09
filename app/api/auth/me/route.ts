import { NextResponse } from "next/server";
import { currentUser } from "@/lib/server/auth";
import { read } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: true, user: null });
  const orders = await read((db) =>
    db.orders.filter((o) => o.buyerId === user.id || o.sellerId === user.id).slice(0, 20)
  );
  return NextResponse.json({ ok: true, user, orders });
}
