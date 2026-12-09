import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { reportThread } from "@/lib/server/chat";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const { reason } = await body<{ reason?: string }>(req);
    const report = await reportThread(decodeURIComponent(id), user.id, reason || "");
    return NextResponse.json({ ok: true, report, ticket: report.id });
  } catch (e) {
    return jsonError(e);
  }
}
