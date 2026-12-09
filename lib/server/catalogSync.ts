/**
 * Синхронизация витрины из статического каталога в БД.
 *
 * Каталог (lib/catalog.ts) остаётся источником данных о товарах,
 * но как только товар участвует в заказе, он материализуется в БД
 * вместе с продавцом — дальше эскроу, остатки и цены живут на сервере.
 */

import { LISTING_BY_SLUG, SELLER_BY_SLUG, resolveListing } from "@/lib/catalog";
import { hashPassword } from "./auth";
import { id, now, type DB } from "./store";

const EXTERNAL_PREFIX = "ext:";

export const externalSellerId = (sellerSlug: string) => `${EXTERNAL_PREFIX}${sellerSlug}`;

/** Гарантировать продавца каталога в БД, вернуть его id. */
export function ensureCatalogSeller(db: DB, sellerSlug: string): string {
  const sellerId = externalSellerId(sellerSlug);
  if (db.users.some((u) => u.id === sellerId)) return sellerId;
  const seller = SELLER_BY_SLUG[sellerSlug];
  const { hash, salt } = hashPassword(id("nopass") + id("nopass"));
  db.users.push({
    id: sellerId,
    email: `${sellerSlug}@sellers.playerok.local`,
    name: seller?.name ?? sellerSlug,
    role: "seller",
    passwordHash: hash,
    salt,
    balance: 0,
    held: 0,
    blocked: false,
    createdAt: now(),
  });
  return sellerId;
}

/**
 * Гарантировать листинг каталога в БД.
 * Цена и остаток при первом появлении берутся из каталога (серверный источник),
 * дальше — только из БД.
 */
export function ensureCatalogListing(db: DB, slug: string): string | null {
  const catalog = LISTING_BY_SLUG[slug] ?? resolveListing(slug);
  if (!catalog) return null;
  const existing = db.listings.find((l) => l.id === `cat:${slug}`);
  if (existing) return existing.id;
  const sellerId = ensureCatalogSeller(db, catalog.sellerSlug);
  db.listings.push({
    id: `cat:${slug}`,
    sellerId,
    title: catalog.title,
    appSlug: catalog.appSlug,
    categorySlug: catalog.categorySlug,
    price: catalog.price,
    quantity: 999,
    description: catalog.description ?? "",
    status: "active",
    createdAt: now(),
  });
  return `cat:${slug}`;
}

export const isExternalSeller = (userId: string) => userId.startsWith(EXTERNAL_PREFIX);
