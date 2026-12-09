import { NextResponse } from "next/server";
import { read } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await read((db) => ({
      users: db.users.length,
      listings: db.listings.length,
      orders: db.orders.length,
    }));
    return NextResponse.json({
      ok: true,
      storage: process.env.UPSTASH_REDIS_REST_URL ? "upstash-redis" : "file",
      stats,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
