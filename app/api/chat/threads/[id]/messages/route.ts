import { NextResponse } from "next/server";
import { body, clientKey, jsonError, rateLimit } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { listMessages, sendMessage } from "@/lib/server/chat";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const since = new URL(req.url).searchParams.get("since");
    const data = await listMessages(decodeURIComponent(id), user.id, since);
    return NextResponse.json({ ok: true, ...data });
  } catch (e) {
    return jsonError(e);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    if (!rateLimit(clientKey(req, "chat-send"), 40, 60_000)) throw new DomainError(429, "Слишком много сообщений, подождите минуту");
    const user = await requireUser();
    const { id } = await ctx.params;
    const data = await body<{ body?: string; attachment?: { name?: string; type?: string; size?: number } }>(req);
    const message = await sendMessage({
      threadId: decodeURIComponent(id),
      userId: user.id,
      body: data.body || "",
      attachment:
        data.attachment && data.attachment.name
          ? {
              name: String(data.attachment.name).slice(0, 120),
              type: String(data.attachment.type || "application/octet-stream"),
              size: Number(data.attachment.size || 0),
            }
          : null,
    });
    return NextResponse.json({ ok: true, message });
  } catch (e) {
    return jsonError(e);
  }
}
