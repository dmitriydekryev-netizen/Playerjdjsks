import Link from "next/link";
import { notFound } from "next/navigation";
import { LISTINGS, SELLERS, SELLER_BY_SLUG, formatNumber, formatPrice, plural } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";
import { ListingCard } from "@/components/ListingCard";

export function generateStaticParams() {
  return SELLERS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seller = SELLER_BY_SLUG[slug];
  return {
    title: seller ? `Все товары продавца ${seller.name}, в продаже ${LISTINGS.filter((l) => l.sellerSlug === slug).length} товаров` : "Продавец",
  };
}

export default async function SellerProductsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seller = SELLER_BY_SLUG[slug];
  if (!seller) notFound();
  const own = LISTINGS.filter((l) => l.sellerSlug === slug);
  const products = own.length ? own : LISTINGS.slice(0, 8);
  const minPrice = Math.min(...products.map((p) => p.price));

  return (
    <div className="container-page pt-5">
      <nav className="flex items-center gap-1.5 text-[12px] text-ink-3 mb-3">
        <Link href="/" className="hover:text-brand-600">Главная</Link>
        <Icon name="chevron-right" size={12} />
        <span className="text-ink-2">{seller.name}</span>
      </nav>

      <div className="card p-4 flex items-center gap-4 flex-wrap">
        <span className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-[22px]" style={{ background: `linear-gradient(145deg, ${seller.color[0]}, ${seller.color[1]})` }}>{seller.glyph}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <Link href={`/profile/${seller.slug}`} className="font-extrabold text-[19px] hover:text-brand-600">{seller.name}</Link>
            {seller.verified && <Icon name="verified" size={16} className="text-brand-500" />}
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[12px]">
            <Stars value={seller.rating} size={12} />
            <span className="font-bold">{seller.rating.toFixed(1)}</span>
            <Link href={`/profile/${seller.slug}/reviews`} className="text-brand-600 font-semibold">{`${formatNumber(seller.reviews)} ${plural(seller.reviews, ["отзыв", "отзыва", "отзывов"])}`}</Link>
            <span className="text-ink-3">от {formatPrice(minPrice)}</span>
          </div>
        </div>
        <div className="flex gap-1.5">
          <Link href={`/profile/${seller.slug}`} className="btn btn-outline h-9 px-3 text-[12px]">Профиль</Link>
          <Link href={`/profile/${seller.slug}/reviews`} className="btn btn-ghost h-9 px-3 text-[12px]">Отзывы</Link>
        </div>
      </div>

      <p className="text-[13px] text-ink-2 mt-3">Всего {`${products.length} ${plural(products.length, ["товар", "товара", "товаров"])} от продавца`}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-x-4 gap-y-6 mt-3">
        {products.map((l) => <ListingCard key={l.slug} listing={l} />)}
      </div>
    </div>
  );
}
