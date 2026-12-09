import Link from "next/link";
import { notFound } from "next/navigation";
import { LISTINGS, SELLERS, SELLER_BY_SLUG, formatNumber, reviewsFor, plural } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";
import { ListingCard } from "@/components/ListingCard";

export function generateStaticParams() {
  return SELLERS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seller = SELLER_BY_SLUG[slug];
  return { title: seller ? `${seller.name} — все товары продавца` : "Профиль продавца" };
}

export default async function SellerProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seller = SELLER_BY_SLUG[slug];
  if (!seller) notFound();
  const own = LISTINGS.filter((l) => l.sellerSlug === slug);
  const products = own.length ? own : LISTINGS.slice(0, 8);
  const reviews = reviewsFor(slug, 10);

  return (
    <div className="container-page pt-5">
      <nav className="flex items-center gap-1.5 text-[12px] text-ink-3 mb-3">
        <Link href="/" className="hover:text-brand-600">Главная</Link>
        <Icon name="chevron-right" size={12} />
        <Link href="/sellers" className="hover:text-brand-600">Продавцы</Link>
        <Icon name="chevron-right" size={12} />
        <span className="text-ink-2">{seller.name}</span>
      </nav>

      <div className="card p-5">
        <div className="flex items-center gap-4 flex-wrap">
          <span
            className="w-20 h-20 rounded-3xl flex items-center justify-center text-white font-black text-[28px] shrink-0"
            style={{ background: `linear-gradient(145deg, ${seller.color[0]}, ${seller.color[1]})` }}
          >
            {seller.glyph}
          </span>
          <div className="flex-1 min-w-0">
            <h1 className="font-extrabold text-[24px] tracking-[-.02em] flex items-center gap-1.5">
              {seller.name}
              {seller.verified && <Icon name="verified" size={18} className="text-brand-500" />}
            </h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[13px] font-bold"><Stars value={seller.rating} size={13} /> {seller.rating.toFixed(1)}</span>
              <Link href={`/profile/${slug}/reviews`} className="text-[12.5px] text-brand-600 font-semibold">{`${formatNumber(seller.reviews)} ${plural(seller.reviews, ["отзыв", "отзыва", "отзывов"])}`}</Link>
              <span className="text-[12px] text-ink-3">на Playerok с {seller.since}</span>
              {seller.online ? (
                <span className="text-[11.5px] font-semibold text-good inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-good" /> онлайн</span>
              ) : (
                <span className="text-[11.5px] text-ink-3">был(а) недавно</span>
              )}
            </div>
            <p className="text-[13px] text-ink-2 mt-2 max-w-[640px]">{seller.description}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {seller.badge && <span className="text-[11px] font-bold bg-brand-50 text-brand-600 px-2 py-1 rounded-md">{seller.badge}</span>}
              {seller.auto && <span className="text-[11px] font-bold bg-[#E8F7EE] text-good px-2 py-1 rounded-md">Автовыдача</span>}
              <span className="text-[11px] font-semibold bg-soft text-ink-2 px-2 py-1 rounded-md">{`${formatNumber(seller.sales)} ${plural(seller.sales, ["продажа", "продажи", "продаж"])}`}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/chats" className="btn btn-outline h-10 px-4 text-[12.5px]"><Icon name="chat" size={15} /> Написать</Link>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4 mt-4 items-start">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-[18px]">Товары продавца <span className="text-ink-3 font-semibold text-[14px]">({products.length})</span></h2>
            <Link href={`/profile/${slug}/reviews`} className="text-[12.5px] font-semibold text-brand-600">Все отзывы</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6">
            {products.slice(0, 16).map((l) => <ListingCard key={l.slug} listing={l} />)}
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-[86px]">
          <div className="card p-4">
            <div className="font-bold text-[13.5px] mb-2">Отзывы</div>
            {reviews.slice(0, 4).map((r) => (
              <div key={r.id} className="py-2 border-b border-line last:border-0">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-soft text-[10px] font-bold flex items-center justify-center">{r.author.slice(0, 1)}</span>
                  <span className="text-[12px] font-semibold flex-1 truncate">{r.author}</span>
                  <Stars value={r.rating} size={10} />
                </div>
                <p className="text-[12px] text-ink-2 mt-1 line-clamp-2">{r.text}</p>
                <div className="text-[10.5px] text-ink-3 mt-0.5">{r.date}</div>
              </div>
            ))}
            <Link href={`/profile/${slug}/reviews`} className="btn btn-ghost h-9 w-full mt-2 text-[12px]">Все отзывы</Link>
          </div>
          <div className="card p-4 bg-soft">
            <div className="font-bold text-[13px] flex items-center gap-1.5"><Icon name="shield" size={15} className="text-good" /> Покупки защищены</div>
            <p className="text-[11.5px] text-ink-2 mt-1 leading-relaxed">Все сделки проходят через гарант Playerok. Средства возвращаются, если товар не получен.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
