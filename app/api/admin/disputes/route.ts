import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { resolveDispute } from "@/lib/server/market";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    const user = await requireUser("moderator");
    const { disputeId, inFavorOf } = await body<{ disputeId?: string; inFavorOf?: "buyer" | "seller" }>(req);
    if (!disputeId || (inFavorOf !== "buyer" && inFavorOf !== "seller")) throw new DomainError(400, "Некорректные данные");
    const order = await resolveDispute(disputeId, user.id, inFavorOf);
    return NextResponse.json({ ok: true, order });
  } catch (e) {
    return jsonError(e);
  }
}
