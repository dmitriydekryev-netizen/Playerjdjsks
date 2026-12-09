"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { LISTING_BY_SLUG, plural } from "@/lib/catalog";
import { ListingCard } from "@/components/ListingCard";
import { Icon } from "@/lib/icons";

export default function FavoritesPage() {
  const { ready, state } = useStore();
  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;
  const items = state.favorites.map((f) => LISTING_BY_SLUG[f]).filter(Boolean);

  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Избранное</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">{`${items.length} ${plural(items.length, ["товар", "товара", "товаров"])} в избранном`}</p>

      {items.length === 0 ? (
        <div className="card p-10 mt-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-soft mx-auto flex items-center justify-center text-ink-3"><Icon name="heart" size={28} /></div>
          <div className="mt-3 font-bold text-[15px]">Пока ничего нет</div>
          <p className="text-[13px] text-ink-2 mt-1">Нажимайте ♥ на карточках товаров, чтобы сохранить их здесь.</p>
          <Link href="/catalog" className="btn btn-primary h-10 px-5 mt-3 text-[13px]">В каталог</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-6 mt-4">
          {items.map((l) => <ListingCard key={l.slug} listing={l} />)}
        </div>
      )}
    </div>
  );
}
