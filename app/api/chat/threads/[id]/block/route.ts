import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { setThreadBlocked } from "@/lib/server/chat";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const { blocked } = await body<{ blocked?: boolean }>(req);
    const thread = await setThreadBlocked(decodeURIComponent(id), user.id, Boolean(blocked));
    return NextResponse.json({ ok: true, thread });
  } catch (e) {
    return jsonError(e);
  }
}
