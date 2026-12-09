import type { MetadataRoute } from "next";
import { APPS, LISTINGS, SELLERS, CATEGORIES } from "@/lib/catalog";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "https://playerok-clone-two.vercel.app").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/catalog", "/games", "/sellers", "/reviews", "/giveaways", "/how-it-works", "/safety", "/payments", "/help", "/about", "/blog", "/contacts", "/referral", "/privacy", "/agreement", "/terms-of-sale", "/seller"].map((p) => ({
    url: BASE + p,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const apps = APPS.flatMap((a) => a.categories.map((c) => ({ url: `${BASE}/app/${a.slug}/${c}`, lastModified: new Date(), priority: 0.6 })));
  const cats = CATEGORIES.map((c) => ({ url: `${BASE}/catalog?category=${c.slug}`, lastModified: new Date(), priority: 0.6 }));
  const sellers = SELLERS.map((s) => ({ url: `${BASE}/profile/${s.slug}/products`, lastModified: new Date(), priority: 0.5 }));
  const products = LISTINGS.slice(0, 500).map((l) => ({ url: `${BASE}/products/${l.slug}`, lastModified: new Date(), priority: 0.5 }));
  return [...staticPages, ...apps, ...cats, ...sellers, ...products];
}
