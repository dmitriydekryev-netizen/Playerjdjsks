import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { requestPayout } from "@/lib/server/market";
import { read } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const payouts = await read((db) => db.payouts.filter((p) => p.userId === user.id));
    const ledger = await read((db) => db.ledger.filter((l) => l.userId === user.id).slice(0, 50));
    return NextResponse.json({ ok: true, payouts, ledger });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = await body<{ amount?: number; method?: string; requisites?: string }>(req);
    const payout = await requestPayout(user.id, Number(data.amount || 0), (data.method || "СБП").slice(0, 40), data.requisites || "");
    return NextResponse.json({ ok: true, payout });
  } catch (e) {
    return jsonError(e);
  }
}
