import { notFound } from "next/navigation";
import { LISTINGS, LISTING_BY_SLUG } from "@/lib/catalog";
import { ProductView } from "@/components/ProductView";

export function generateStaticParams() {
  return LISTINGS.slice(0, 60).map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = LISTING_BY_SLUG[slug];
  if (!listing) return { title: "Товар не найден" };
  return {
    title: `${listing.title} — купить за ${listing.price} ₽`,
    description: listing.description,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = LISTING_BY_SLUG[slug];
  if (!listing) notFound();
  const others = LISTINGS.filter((l) => l.slug !== listing.slug);
  const related = [
    ...others.filter((l) => l.appSlug === listing.appSlug && l.categorySlug === listing.categorySlug),
    ...others.filter((l) => l.appSlug === listing.appSlug && l.categorySlug !== listing.categorySlug),
    ...others.filter((l) => l.appSlug !== listing.appSlug && l.categorySlug === listing.categorySlug),
  ].slice(0, 8);
  return <ProductView listing={listing} related={related} />;
}
