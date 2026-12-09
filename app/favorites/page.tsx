"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { LISTING_BY_SLUG, SELLER_BY_SLUG, formatNumber, plural, resolveListing } from "@/lib/catalog";
import { ListingCard } from "@/components/ListingCard";
import { Icon } from "@/lib/icons";

export default function FavoritesPage() {
  const { ready, state, toggleFollow } = useStore();
  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;
  const items = state.favorites.map((f) => resolveListing(f)).filter(Boolean) as NonNullable<ReturnType<typeof resolveListing>>[];
  const followed = state.followed.map((s) => SELLER_BY_SLUG[s]).filter(Boolean);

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

      <section className="mt-8">
        <h2 className="text-[19px] font-extrabold tracking-[-.02em]">Подписки на продавцов</h2>
        {followed.length === 0 ? (
          <div className="card mt-3 p-5 text-[12.5px] text-ink-2">
            Подпишитесь на продавца на странице товара — здесь появятся его новые предложения.
          </div>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {followed.map((s) => (
              <div key={s.slug} className="card flex items-center gap-2.5 p-3">
                <Link href={`/profile/${s.slug}/products`} className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[15px] font-black text-white" style={{ background: `linear-gradient(145deg, ${s.color[0]}, ${s.color[1]})` }}>
                    {s.glyph}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-bold">{s.name}</span>
                    <span className="block text-[11px] text-ink-3">{`${formatNumber(s.reviews)} отзывов · ${s.online ? "онлайн" : "не в сети"}`}</span>
                  </span>
                </Link>
                <button onClick={() => toggleFollow(s.slug)} className="btn btn-ghost h-8 px-2.5 text-[11.5px]">Отписаться</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
