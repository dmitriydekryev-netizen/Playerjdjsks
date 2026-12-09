"use client";

import Link from "next/link";
import { APP_BY_SLUG, Listing, formatNumber, formatPrice, listingHref } from "@/lib/catalog";
import { BRAND_ICONS } from "@/lib/brandIcons";
import { BrandMark, Icon, Stars } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { BuySheet } from "./BuySheet";

const BRAND_ICON_KEYS: Record<string, unknown> = BRAND_ICONS;

/** Presentation-only helpers so covers look like real marketplace thumbnails. */
function coverPalette(listing: Listing): [string, string] {
  const app = APP_BY_SLUG[listing.appSlug];
  const base = app?.colors ?? (["#1d4ed8", "#60a5fa"] as [string, string]);
  const seed = listing.imageSeed % 4;
  const lighten = (hex: string, amount: number) => {
    const n = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amount));
    const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amount));
    const b = Math.min(255, Math.max(0, (n & 255) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  };
  const variants: [string, string][] = [
    base,
    [lighten(base[0], 22), lighten(base[1], -18)],
    [lighten(base[0], -26), lighten(base[1], 18)],
    [lighten(base[1], -10), lighten(base[0], 34)],
  ];
  return variants[seed];
}

/**
 * Product cover — a stylised gift-card: brand gradient, card notch pattern,
 * the game's real logo, an amount chip and the seller badge.
 * Looks like a real marketplace listing thumbnail at any size.
 */
export function ProductImage({
  listing,
  size = "card",
  className = "",
}: {
  listing: Listing;
  size?: "card" | "thumb" | "big";
  className?: string;
}) {
  const app = APP_BY_SLUG[listing.appSlug];
  const [from, to] = coverPalette(listing);
  const glyph = app?.glyph ?? "★";
  const big = size === "big";
  const hasBrand = Boolean(app && listing.appSlug in BRAND_ICON_KEYS);
  const amount = listing.attributes.find((a) => /количеств|номинал/i.test(a.label))?.value ?? app?.unit ?? "";
  const compact = size === "thumb";

  return (
    <div
      className={`relative overflow-hidden ${big ? "rounded-[22px]" : "rounded-[14px]"} ${className}`}
      style={{
        background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
        aspectRatio: "1 / 1",
      }}
      aria-hidden="true"
    >
      {/* card gloss + pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(120% 80% at 100% 0%, rgba(255,255,255,.38) 0%, rgba(255,255,255,0) 52%), radial-gradient(90% 70% at 0% 100%, rgba(0,0,0,.34) 0%, rgba(0,0,0,0) 62%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[.16]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(255,255,255,.9) 0 2px, transparent 2px 22px)",
        }}
      />
      <div className="absolute -right-6 -top-7 h-20 w-20 rounded-full bg-white/15" />
      <div className="absolute -left-8 -bottom-9 h-24 w-24 rounded-full bg-black/15" />

      {/* brand logo */}
      <div className="absolute inset-0 flex items-center justify-center">
        {hasBrand ? (
          <BrandMark
            slug={listing.appSlug}
            size={big ? 132 : compact ? 44 : 68}
            color="rgba(255,255,255,.97)"
            className="drop-shadow-[0_10px_22px_rgba(0,0,0,.28)]"
          />
        ) : (
          <span
            className="font-black text-white/95 leading-none tracking-tighter select-none"
            style={{ fontSize: glyph.length > 2 ? "26%" : glyph.length > 1 ? "34%" : "46%", textShadow: "0 6px 18px rgba(0,0,0,.25)" }}
          >
            {glyph}
          </span>
        )}
      </div>

      {/* top-left brand chip + bottom-left amount, like a gift card */}
      {!compact && (
        <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/22 px-1.5 py-[3px] backdrop-blur-sm">
          <span className="text-[9.5px] font-extrabold uppercase tracking-wide text-white/95 line-clamp-1 max-w-[86px]">
            {listing.appName}
          </span>
        </div>
      )}
      {!compact && amount && (
        <div className="absolute right-2 top-2 rounded-md bg-white/92 px-1.5 py-[3px] text-[9.5px] font-extrabold text-ink max-w-[74px] truncate">
          {amount}
        </div>
      )}
      {big && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-white/95 text-[12px] font-bold bg-black/25 backdrop-blur px-2.5 py-1 rounded-lg">{listing.appName}</span>
          {listing.delivery === "auto" && (
            <span className="inline-flex items-center gap-1 text-white text-[11px] font-bold bg-black/30 backdrop-blur px-2.5 py-1 rounded-lg">
              <Icon name="bolt" size={12} /> Автовыдача
            </span>
          )}
        </div>
      )}
      <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />
    </div>
  );
}

export function ListingCard({ listing, layout = "grid" }: { listing: Listing; layout?: "grid" | "row" }) {
  const { toggleFavorite, isFavorite } = useStore();
  const fav = isFavorite(listing.slug);

  if (layout === "row") {
    return (
      <div className="group flex gap-3 rounded-2xl border border-line bg-white p-2.5 hover:border-brand-200 hover:shadow-[0_14px_34px_-24px_rgba(16,24,40,.5)] transition">
        <Link href={listingHref(listing)} className="w-[92px] shrink-0 sm:w-[104px]">
          <ProductImage listing={listing} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start gap-2">
            <Link href={listingHref(listing)} className="text-[13.5px] font-semibold leading-snug line-clamp-2 hover:text-brand-600">
              {listing.title}
            </Link>
            <button
              onClick={() => toggleFavorite(listing.slug)}
              aria-label={fav ? "Убрать из избранного" : "В избранное"}
              className={`ml-auto shrink-0 rounded-full p-1 ${fav ? "text-bad" : "text-ink-3 hover:text-bad"}`}
            >
              <Icon name={fav ? "heart-filled" : "heart"} size={16} />
            </button>
          </div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[17px] font-extrabold leading-none">{formatPrice(listing.price)}</span>
              {listing.discount > 0 && <span className="rounded bg-[#FF3B4A]/10 px-1 text-[11px] font-extrabold text-[#FF3B4A]">−{listing.discount}%</span>}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-ink-3">
              <Stars value={listing.rating} size={10} />
              <span>{formatNumber(listing.reviews)}</span>
              {listing.delivery === "auto" && <span className="hidden sm:inline font-bold text-good">Автовыдача</span>}
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <Link href={`/profile/${listing.sellerSlug}/products`} className="text-[11px] text-ink-3 truncate hover:text-brand-600">
              {listing.sellerSlug}
            </Link>
            <BuySheet slug={listing.slug}>
              <span className="btn btn-primary h-7 px-3 text-[11.5px]">Купить</span>
            </BuySheet>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative flex flex-col">
      <Link href={listingHref(listing)} className="block relative">
        <ProductImage listing={listing} className="w-full transition-transform duration-300 group-hover:scale-[1.02]" />
        {listing.discount > 0 && (
          <span className="absolute left-2 top-[34px] inline-flex items-center bg-[#FF3B4A] text-white text-[10.5px] font-extrabold px-1.5 py-[3px] rounded-md shadow-sm">
            −{listing.discount}%
          </span>
        )}
        {listing.delivery === "auto" && (
          <span className="absolute left-2 bottom-2 inline-flex items-center gap-1 bg-white/94 backdrop-blur text-[10px] font-bold px-1.5 py-[3px] rounded-md shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-good pulse-dot" />
            Автовыдача
          </span>
        )}
      </Link>
      <button
        onClick={() => toggleFavorite(listing.slug)}
        aria-label={fav ? "Убрать из избранного" : "В избранное"}
        className={`absolute right-1.5 top-1.5 w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm bg-white/92 hover:bg-white ${fav ? "text-bad" : "text-ink-2"}`}
      >
        <Icon name={fav ? "heart-filled" : "heart"} size={15} />
      </button>

      <div className="pt-2 flex flex-col gap-1 flex-1">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="font-extrabold text-[16.5px] leading-none">{formatPrice(listing.price)}</span>
          {listing.oldPrice && <span className="text-[11.5px] text-ink-3 line-through leading-none">{formatNumber(listing.oldPrice)} ₽</span>}
        </div>
        <Link href={listingHref(listing)} className="text-[12.5px] leading-[1.35] font-medium text-ink line-clamp-2 hover:text-brand-600">
          {listing.title}
        </Link>
        <div className="mt-auto pt-1 flex items-center justify-between gap-1.5">
          <Link href={`/profile/${listing.sellerSlug}/products`} className="text-[11px] text-ink-3 truncate hover:text-brand-600">
            {listing.sellerSlug}
          </Link>
          <span className="text-[11px] text-ink-3 inline-flex items-center gap-1 shrink-0">
            <Stars value={listing.rating} size={10} />
            {formatNumber(listing.reviews)}
          </span>
        </div>
        <BuySheet slug={listing.slug}>
          <span className="mt-1.5 flex w-full items-center justify-center rounded-xl bg-brand-50 py-1.5 text-[12px] font-bold text-brand-600 transition hover:bg-brand-100">
            Купить
          </span>
        </BuySheet>
      </div>
    </div>
  );
}

export function AppTile({
  slug,
  name,
  glyph,
  colors,
  href,
  size = 64,
  sub,
}: {
  slug?: string;
  name: string;
  glyph: string;
  colors: [string, string];
  href: string;
  size?: number;
  sub?: string;
}) {
  return (
    <Link href={href} className="flex flex-col items-center gap-1.5 w-[72px] sm:w-[84px] shrink-0 group">
      <span
        className="rounded-[20px] flex items-center justify-center text-white font-black shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:shadow-md"
        style={{
          width: size,
          height: size,
          background: `linear-gradient(145deg, ${colors[0]}, ${colors[1]})`,
          fontSize: glyph.length > 2 ? size * 0.26 : glyph.length > 1 ? size * 0.32 : size * 0.4,
          letterSpacing: "-1px",
        }}
      >
        {slug && slug in BRAND_ICON_KEYS ? <BrandMark slug={slug} size={Math.round(size * 0.62)} /> : glyph}
      </span>
      <span className="text-[11px] sm:text-[12px] text-center leading-tight text-ink line-clamp-1 w-full">{name}</span>
      {sub && <span className="text-[10px] text-ink-3 leading-none -mt-1">{sub}</span>}
    </Link>
  );
}
