import { NextResponse } from "next/server";
import { body, jsonError } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { id, now, pushAudit, transaction } from "@/lib/server/store";
import { DomainError } from "@/lib/server/market";

export async function POST(req: Request) {
  try {
    const admin = await requireUser("admin");
    const data = await body<{ action?: "create" | "toggle"; code?: string; kind?: "percent" | "fixed"; value?: number; minAmount?: number; usageLimit?: number; promoId?: string }>(req);

    const result = await transaction((db) => {
      if (data.action === "toggle") {
        const promo = db.promos.find((p) => p.id === data.promoId);
        if (!promo) throw new DomainError(404, "Промокод не найден");
        promo.active = !promo.active;
        pushAudit(db, admin.id, "promo.toggle", promo.id, { active: promo.active });
        return promo;
      }
      const code = (data.code || "").trim().toUpperCase();
      const value = Math.round(Number(data.value || 0));
      const minAmount = Math.max(0, Math.round(Number(data.minAmount || 0)));
      const usageLimit = Math.max(1, Math.round(Number(data.usageLimit || 100)));
      if (!/^[A-Z0-9_-]{3,24}$/.test(code)) throw new DomainError(400, "Код: 3–24 символа, латиница, цифры, - и _");
      if (data.kind !== "percent" && data.kind !== "fixed") throw new DomainError(400, "Тип скидки: percent или fixed");
      if (value <= 0) throw new DomainError(400, "Значение скидки должно быть положительным");
      if (data.kind === "percent" && value > 90) throw new DomainError(400, "Процент не может быть больше 90");
      if (db.promos.some((p) => p.code === code)) throw new DomainError(409, "Такой промокод уже есть");
      const promo = { id: id("prm"), code, kind: data.kind, value, minAmount, usageLimit, used: 0, active: true, createdAt: now() };
      db.promos.unshift(promo);
      pushAudit(db, admin.id, "promo.create", promo.id, { code, value, kind: data.kind });
      return promo;
    });
    return NextResponse.json({ ok: true, promo: result });
  } catch (e) {
    return jsonError(e);
  }
}
