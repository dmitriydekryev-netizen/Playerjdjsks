import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { pushAudit, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    const mod = await requireUser("moderator");
    const { reviewId, status } = await body<{ reviewId?: string; status?: "published" | "hidden" }>(req);
    if (!reviewId || (status !== "published" && status !== "hidden")) throw new DomainError(400, "Некорректные данные");
    const review = await transaction((db) => {
      const item = db.reviews.find((r) => r.id === reviewId);
      if (!item) throw new DomainError(404, "Отзыв не найден");
      item.status = status;
      pushAudit(db, mod.id, `review.${status}`, item.id);
      return item;
    });
    return NextResponse.json({ ok: true, review });
  } catch (e) {
    return jsonError(e);
  }
}
