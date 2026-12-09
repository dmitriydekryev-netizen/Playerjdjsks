import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { processPayout } from "@/lib/server/market";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    const user = await requireUser("moderator");
    const { payoutId, decision } = await body<{ payoutId?: string; decision?: "paid" | "rejected" }>(req);
    if (!payoutId || (decision !== "paid" && decision !== "rejected")) throw new DomainError(400, "Некорректные данные");
    const payout = await processPayout(payoutId, user.id, decision);
    return NextResponse.json({ ok: true, payout });
  } catch (e) {
    return jsonError(e);
  }
}
