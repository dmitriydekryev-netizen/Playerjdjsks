import { NextResponse } from "next/server";
import { jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { ensureOrderThread, ensureSupportThread, listThreads } from "@/lib/server/chat";
import { DomainError } from "@/lib/server/market";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const threads = await listThreads(user.id);
    const unread = threads.reduce((a, t) => a + t.unread, 0);
    return NextResponse.json({ ok: true, threads, unread });
  } catch (e) {
    return jsonError(e);
  }
}

/** Создание треда: поддержка (без параметров) или по заказу (orderId). */
export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = (await req.json().catch(() => ({}))) as { orderId?: string };
    const thread = data.orderId ? await ensureOrderThread(data.orderId, user.id) : await ensureSupportThread(user.id);
    if (!thread) throw new DomainError(500, "Не удалось создать диалог");
    return NextResponse.json({ ok: true, thread });
  } catch (e) {
    return jsonError(e);
  }
}
