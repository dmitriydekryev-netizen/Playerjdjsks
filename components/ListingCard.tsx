"use client";

import Link from "next/link";
import { APP_BY_SLUG, Listing, formatNumber, formatPrice, listingHref } from "@/lib/catalog";
import { BRAND_ICONS } from "@/lib/brandIcons";

const BRAND_ICON_KEYS: Record<string, unknown> = BRAND_ICONS;
import { BrandMark, Icon, Stars } from "@/lib/icons";
import { useStore } from "@/lib/store";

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
  const colors = app?.colors ?? ["#1d4ed8", "#60a5fa"];
  const angle = 120 + (listing.imageSeed % 90);
  const glyph = app?.glyph ?? "★";
  const big = size === "big";

  return (
    <div
      className={`relative overflow-hidden rounded-[16px] ${className}`}
      style={{
        background: `linear-gradient(${angle}deg, ${colors[0]} 0%, ${colors[1]} 62%, ${colors[0]} 140%)`,
        aspectRatio: size === "big" ? "1 / 1" : "1 / 1",
      }}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(120% 90% at 100% 0%, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 55%), radial-gradient(90% 70% at 0% 100%, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 60%)",
        }}
      />
      <div
        className="absolute -left-6 -top-8 h-24 w-24 rounded-full opacity-25"
        style={{ background: "rgba(255,255,255,.9)", filter: "blur(2px)" }}
      />
      <div
        className="absolute -right-8 -bottom-10 h-32 w-32 rounded-full opacity-20"
        style={{ background: "rgba(0,0,0,.9)" }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        {app && listing.appSlug in BRAND_ICON_KEYS ? (
          <BrandMark
            slug={listing.appSlug}
            size={big ? 132 : 76}
            color="rgba(255,255,255,.96)"
            className="drop-shadow-[0_10px_24px_rgba(0,0,0,.28)]"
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
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 40%)" }}
      />
      {big && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="text-white/90 text-[12px] font-bold bg-black/20 backdrop-blur px-2.5 py-1 rounded-lg">
            {listing.appName}
          </span>
          {listing.delivery === "auto" && (
            <span className="inline-flex items-center gap-1 text-white text-[11px] font-bold bg-black/25 backdrop-blur px-2.5 py-1 rounded-lg">
              <Icon name="bolt" size={12} /> Автовыдача
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  const { toggleFavorite, isFavorite, addToCart } = useStore();
  const fav = isFavorite(listing.slug);
  return (
    <div className="group relative flex flex-col">
      <Link href={listingHref(listing)} className="block relative">
        <ProductImage listing={listing} className="w-full transition-transform duration-300 group-hover:scale-[1.015]" /> 
        {listing.delivery === "auto" && (
          <span className="absolute left-2 bottom-2 inline-flex items-center gap-1 bg-white/92 backdrop-blur text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-good pulse-dot" />
            Автовыдача
          </span>
        )}
        {listing.discount > 0 && (
          <span className="absolute left-2 top-2 inline-flex items-center bg-[#FF3B4A] text-white text-[10.5px] font-extrabold px-1.5 py-1 rounded-lg shadow-sm">
            −{listing.discount}%
          </span>
        )}
      </Link>
      <button
        onClick={(e) => {
          e.preventDefault();
          toggleFavorite(listing.slug);
        }}
        aria-label={fav ? "Убрать из избранного" : "В избранное"}
        className={`absolute right-2 top-2 w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm bg-white/90 hover:bg-white ${
          fav ? "text-bad" : "text-ink-3"
        }`}
      >
        <Icon name={fav ? "heart-filled" : "heart"} size={15} />
      </button>

      <div className="pt-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-extrabold text-[17px] leading-none">{formatPrice(listing.price)}</span>
          {listing.oldPrice && (
            <span className="text-[12px] text-ink-3 line-through leading-none">{formatNumber(listing.oldPrice)} ₽</span>
          )}
        </div>
        <Link href={listingHref(listing)} className="text-[13px] leading-[1.35] font-medium text-ink line-clamp-2 hover:text-brand-600">
          {listing.title}
        </Link>
        <div className="mt-auto pt-1 flex items-center justify-between gap-2">
          <span className="text-[11px] text-ink-3 truncate inline-flex items-center gap-1">
            <Icon name="user" size={11} /> {listing.sellerSlug}
          </span>
          <span className="text-[11px] text-ink-3 inline-flex items-center gap-1 shrink-0">
            <Stars value={listing.rating} size={10} />
            {formatNumber(listing.reviews)}
          </span>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          addToCart(listing.slug);
        }}
        aria-label="В корзину"
        className="absolute right-2 bottom-[92px] w-8 h-8 rounded-full bg-brand-500 text-white items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity hidden md:flex hover:bg-brand-600"
      >
        <Icon name="cards" size={15} />
      </button>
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
}: {
  slug?: string;
  name: string;
  glyph: string;
  colors: [string, string];
  href: string;
  size?: number;
}) {
  return (
    <Link href={href} className="flex flex-col items-center gap-1.5 w-[74px] sm:w-[84px] shrink-0 group">
      <span
        className="rounded-[18px] flex items-center justify-center text-white font-black shadow-sm transition-transform group-hover:scale-105 group-hover:shadow-md"
        style={{
          width: size,
          height: size,
          background: `linear-gradient(145deg, ${colors[0]}, ${colors[1]})`,
          fontSize: glyph.length > 2 ? size * 0.26 : glyph.length > 1 ? size * 0.32 : size * 0.4,
          letterSpacing: "-1px",
        }}
      >
        {slug && slug in BRAND_ICON_KEYS ? (
          <BrandMark slug={slug} size={Math.round(size * 0.62)} />
        ) : (
          glyph
        )}
      </span>
      <span className="text-[11px] sm:text-[12px] text-center leading-tight text-ink line-clamp-1 w-full">{name}</span>
    </Link>
  );
}
