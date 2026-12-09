/** Сид промокодов платформы: при первом обращении каталог попадает в БД. */

import { id, now, type DB } from "./store";

export const DEFAULT_PROMOS = [
  { code: "PLAYEROK", kind: "percent" as const, value: 10, minAmount: 500, usageLimit: 10_000 },
  { code: "WELCOME", kind: "fixed" as const, value: 300, minAmount: 1000, usageLimit: 10_000 },
  { code: "GAMEON", kind: "percent" as const, value: 15, minAmount: 2000, usageLimit: 5000 },
  { code: "STEAM", kind: "fixed" as const, value: 150, minAmount: 300, usageLimit: 10_000 },
  { code: "BOOST", kind: "percent" as const, value: 7, minAmount: 0, usageLimit: 10_000 },
];

export function ensureDefaultPromos(db: DB) {
  if (db.promos.length > 0) return;
  for (const p of DEFAULT_PROMOS) {
    db.promos.push({ id: id("prm"), ...p, used: 0, active: true, createdAt: now() });
  }
}
