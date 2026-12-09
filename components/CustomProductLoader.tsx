"use client";

import Link from "next/link";
import { LISTING_BY_SLUG, LISTINGS, resolveListing } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";
import { ProductView } from "./ProductView";

/**
 * Пользовательские объявления живут в localStorage, поэтому их страница
 * собирается на клиенте после гидрации стора. Если объявления нет — честный 404-экран.
 */
export function CustomProductLoader({ slug }: { slug: string }) {
  const { ready, state } = useStore();

  if (!ready) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-[900px] space-y-3">
          <div className="h-6 w-1/3 animate-pulse rounded-lg bg-soft" />
          <div className="grid gap-4 sm:grid-cols-[300px_1fr]">
            <div className="aspect-square animate-pulse rounded-2xl bg-soft" />
            <div className="space-y-2">
              <div className="h-8 w-2/3 animate-pulse rounded-lg bg-soft" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-soft" />
              <div className="h-10 w-40 animate-pulse rounded-xl bg-soft" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const owned = state.customListings.find((l) => l.slug === slug);
  const listing = owned ? resolveListing(slug) : LISTING_BY_SLUG[slug];

  if (!listing) {
    return (
      <div className="container-page max-w-[560px] py-16 text-center">
        <div className="card p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-soft text-ink-3">
            <Icon name="ban" size={28} />
          </div>
          <h1 className="mt-3 text-[21px] font-extrabold">Объявление не найдено</h1>
          <p className="mt-1 text-[13px] text-ink-2">Возможно, продавец снял товар с продажи или ссылка устарела.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link href="/catalog" className="btn btn-primary h-10 px-4 text-[13px]">Перейти в каталог</Link>
            <Link href="/search" className="btn btn-outline h-10 px-4 text-[13px]">Найти похожее</Link>
          </div>
        </div>
      </div>
    );
  }

  const others = LISTINGS.filter((l) => l.appSlug === listing.appSlug || l.categorySlug === listing.categorySlug).slice(0, 8);
  return <ProductView listing={listing} related={others} />;
}
