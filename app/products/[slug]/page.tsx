import { notFound } from "next/navigation";
import { LISTINGS, LISTING_BY_SLUG } from "@/lib/catalog";
import { ProductView } from "@/components/ProductView";
import { CustomProductLoader } from "@/components/CustomProductLoader";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://playerok-clone-two.vercel.app").replace(/\/$/, "");

export function generateStaticParams() {
  return LISTINGS.slice(0, 60).map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = LISTING_BY_SLUG[slug];
  if (!listing) {
    // Пользовательские объявления создаются на клиенте — отдаём нейтральные метаданные.
    return { title: "Объявление Playerok", description: "Товар продавца на маркетплейсе Playerok: безопасная сделка и гарантия." };
  }
  const app = listing.appName;
  return {
    title: `${listing.title} — купить за ${listing.price} ₽`,
    description: `${listing.description} ${app}, ${listing.categoryName.toLowerCase()}. Гарантия сделки Playerok, выдача 24/7.`,
    openGraph: { title: listing.title, description: listing.description, type: "website" },
    alternates: { canonical: `/products/${listing.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = LISTING_BY_SLUG[slug];

  if (!listing) {
    // Может быть пользовательским объявлением из localStorage.
    return <CustomProductLoader slug={slug} />;
  }

  const others = LISTINGS.filter((l) => l.slug !== listing.slug);
  const related = [
    ...others.filter((l) => l.appSlug === listing.appSlug && l.categorySlug === listing.categorySlug),
    ...others.filter((l) => l.appSlug === listing.appSlug && l.categorySlug !== listing.categorySlug),
    ...others.filter((l) => l.appSlug !== listing.appSlug && l.categorySlug === listing.categorySlug),
  ].slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    image: `${SITE}/img/hero-apps.jpg`,
    category: `${listing.appName} · ${listing.categoryName}`,
    offers: {
      "@type": "Offer",
      price: listing.price,
      priceCurrency: "RUB",
      availability: "https://schema.org/InStock",
      url: `${SITE}/products/${listing.slug}`,
    },
    ...(listing.reviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: listing.rating,
            reviewCount: Math.max(1, Math.round(listing.reviews / 10)),
          },
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductView listing={listing} related={related} />
    </>
  );
}
