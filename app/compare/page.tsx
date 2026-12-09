"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { LISTING_BY_SLUG, SELLER_BY_SLUG, formatNumber, formatPrice, listingHref } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";
import { ProductImage } from "@/components/ListingCard";

export default function ComparePage() {
  const { ready, state, toggleCompare, addToCart } = useStore();
  const items = state.compare.map((s) => LISTING_BY_SLUG[s]).filter(Boolean);

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Сравнение товаров</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">До 4 товаров рядом — цена, продавец, выдача и условия</p>

      {items.length === 0 ? (
        <div className="card p-10 mt-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-soft mx-auto flex items-center justify-center text-ink-3"><Icon name="grid" size={28} /></div>
          <div className="mt-3 font-bold text-[15px]">Пока ничего не добавлено</div>
          <p className="text-[13px] text-ink-2 mt-1">Нажмите «Сравнить» на странице товара, чтобы добавить его сюда.</p>
          <Link href="/catalog" className="btn btn-primary h-10 px-5 mt-3 text-[13px]">В каталог</Link>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-x-2">
            <thead>
              <tr>
                <th className="w-[150px]" />
                {items.map((l) => (
                  <th key={l.slug} className="align-top text-left card p-3">
                    <Link href={listingHref(l)} className="block">
                      <ProductImage listing={l} className="w-full mb-2" />
                      <div className="text-[12.5px] font-semibold line-clamp-2 hover:text-brand-600">{l.title}</div>
                    </Link>
                    <button onClick={() => toggleCompare(l.slug)} className="mt-2 text-[11.5px] font-semibold text-ink-3 hover:text-bad inline-flex items-center gap-1">
                      <Icon name="close" size={12} /> Убрать
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[12.5px]">
              {[
                { l: "Цена", get: (l: (typeof items)[0]) => <span className="font-extrabold text-[15px]">{formatPrice(l.price)}</span> },
                { l: "Скидка", get: (l: (typeof items)[0]) => (l.discount ? <span className="font-bold text-bad">−{l.discount}%</span> : <span className="text-ink-3">—</span>) },
                { l: "Рейтинг", get: (l: (typeof items)[0]) => <span className="inline-flex items-center gap-1"><Stars value={l.rating} size={11} /> {l.rating.toFixed(1)}</span> },
                { l: "Отзывы", get: (l: (typeof items)[0]) => formatNumber(l.reviews) },
                { l: "Продавец", get: (l: (typeof items)[0]) => <Link href={`/profile/${l.sellerSlug}/products`} className="text-brand-600 font-semibold">{SELLER_BY_SLUG[l.sellerSlug]?.name ?? l.sellerSlug}</Link> },
                { l: "Выдача", get: (l: (typeof items)[0]) => (l.delivery === "auto" ? <span className="text-good font-semibold">Автовыдача</span> : "Вручную · до 30 мин") },
                { l: "Платформа", get: (l: (typeof items)[0]) => l.platform },
                { l: "Регион", get: (l: (typeof items)[0]) => l.region },
                { l: "В наличии", get: (l: (typeof items)[0]) => `${l.quantity} шт.` },
                { l: "Категория", get: (l: (typeof items)[0]) => l.categoryName },
              ].map((row) => (
                <tr key={row.l}>
                  <td className="text-ink-3 font-semibold py-2">{row.l}</td>
                  {items.map((l) => (
                    <td key={l.slug} className="card px-3 py-2 align-middle">{row.get(l)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <td />
                {items.map((l) => (
                  <td key={l.slug} className="pt-2">
                    <button onClick={() => addToCart(l.slug)} className="btn btn-primary h-10 w-full text-[12.5px]">В корзину</button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
