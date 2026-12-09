import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { pushAudit, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    const mod = await requireUser("moderator");
    const { reportId, action } = await body<{ reportId?: string; action?: "resolve" | "blockSeller" }>(req);
    if (!reportId) throw new DomainError(400, "Не указана жалоба");
    const report = await transaction((db) => {
      const item = db.reports.find((r) => r.id === reportId);
      if (!item) throw new DomainError(404, "Жалоба не найдена");
      if (item.status === "resolved") throw new DomainError(409, "Жалоба уже закрыта");
      if (action === "blockSeller") {
        const listing = db.listings.find((l) => l.id === item.target || l.title === item.target);
        if (listing) {
          listing.status = "paused";
          const seller = db.users.find((u) => u.id === listing.sellerId);
          if (seller) seller.blocked = true;
        }
      }
      item.status = "resolved";
      pushAudit(db, mod.id, "report.resolve", item.id, { action: action ?? "resolve" });
      return item;
    });
    return NextResponse.json({ ok: true, report });
  } catch (e) {
    return jsonError(e);
  }
}
