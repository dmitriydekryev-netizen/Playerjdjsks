import { NextResponse } from "next/server";
import { jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { read } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireUser("moderator");
    const data = await read((db) => ({
      users: db.users.map((u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, balance: u.balance, held: u.held, blocked: u.blocked, createdAt: u.createdAt })),
      listings: db.listings,
      orders: db.orders,
      payouts: db.payouts,
      disputes: db.disputes,
      promos: db.promos,
      reviews: db.reviews.slice(0, 100),
      reports: db.reports,
      audit: db.audit.slice(0, 100),
      platformRevenue: db.platformRevenue,
      totals: {
        users: db.users.length,
        sellers: db.listings.reduce((acc, l) => acc.add(l.sellerId), new Set<string>()).size,
        listings: db.listings.filter((l) => l.status === "active").length,
        orders: db.orders.length,
        gmv: db.orders.filter((o) => o.status !== "cancelled" && o.status !== "refunded").reduce((a, o) => a + o.amount, 0),
        disputes: db.disputes.filter((d) => d.status === "open").length,
        pendingPayouts: db.payouts.filter((p) => p.status === "pending").length,
        reports: db.reports.filter((r) => r.status === "open").length,
        promos: db.promos.filter((p) => p.active).length,
      },
    }));
    return NextResponse.json({ ok: true, ...data });
  } catch (e) {
    return jsonError(e);
  }
}
