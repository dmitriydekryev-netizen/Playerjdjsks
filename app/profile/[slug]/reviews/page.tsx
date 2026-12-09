import Link from "next/link";
import { notFound } from "next/navigation";
import { SELLERS, SELLER_BY_SLUG, formatNumber, reviewsFor, plural } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";

export function generateStaticParams() {
  return SELLERS.map((s) => ({ slug: s.slug }));
}

export default async function SellerReviewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seller = SELLER_BY_SLUG[slug];
  if (!seller) notFound();
  const reviews = reviewsFor(slug, 24);

  return (
    <div className="container-page pt-5 max-w-[900px]">
      <nav className="flex items-center gap-1.5 text-[12px] text-ink-3 mb-3">
        <Link href="/" className="hover:text-brand-600">Главная</Link>
        <Icon name="chevron-right" size={12} />
        <Link href={`/profile/${seller.slug}/products`} className="hover:text-brand-600">{seller.name}</Link>
        <Icon name="chevron-right" size={12} />
        <span className="text-ink-2">Отзывы</span>
      </nav>

      <div className="card p-5 flex items-center gap-5 flex-wrap">
        <span className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-[22px]" style={{ background: `linear-gradient(145deg, ${seller.color[0]}, ${seller.color[1]})` }}>{seller.glyph}</span>
        <div className="flex-1">
          <h1 className="font-extrabold text-[20px]">Отзывы о {seller.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Stars value={seller.rating} size={14} />
            <span className="font-bold text-[14px]">{seller.rating.toFixed(1)}</span>
            <span className="text-[12.5px] text-ink-3">{`${formatNumber(seller.reviews)} ${plural(seller.reviews, ["отзыв", "отзыва", "отзывов"])}`}</span>
          </div>
        </div>
        <Link href={`/profile/${seller.slug}/products`} className="btn btn-primary h-10 px-4 text-[12.5px]">К товарам</Link>
      </div>

      <div className="mt-3 space-y-2">
        {reviews.map((r) => (
          <div key={r.id} className="card p-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-[12px]">{r.author.slice(0, 1)}</span>
              <div className="flex-1">
                <div className="text-[13px] font-bold">{r.author}</div>
                <div className="text-[11px] text-ink-3">{r.date}</div>
              </div>
              <Stars value={r.rating} size={12} />
            </div>
            <p className="mt-2 text-[13px] text-ink-2">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
