import { Metadata } from "next";
import { CATEGORIES, CATEGORY_NAMES, LISTINGS } from "@/lib/catalog";
import { CatalogView } from "@/components/CatalogView";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = { title: "Каталог товаров" };

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const q = typeof sp.q === "string" ? sp.q.toLowerCase() : undefined;
  const sort = typeof sp.sort === "string" ? sp.sort : undefined;
  const max = typeof sp.max === "string" ? Number(sp.max) : undefined;

  let list = LISTINGS;
  if (category) list = list.filter((l) => l.categorySlug === category);
  if (q) list = list.filter((l) => l.title.toLowerCase().includes(q) || l.appName.toLowerCase().includes(q));

  const title = category ? `${CATEGORY_NAMES[category] ?? "Товары"}` : "Все товары";

  return (
    <div className="container-page">
      <CatalogView
        base={list}
        title={title}
        breadcrumbs={[{ label: "Каталог", href: "/catalog" }, ...(category ? [{ label: title }] : [])]}
        tabs={CATEGORIES.map((c) => ({
          slug: c.slug,
          name: c.name,
          count: LISTINGS.filter((l) => l.categorySlug === c.slug).length,
          href: `/catalog?category=${c.slug}`,
        }))}
        activeTab={category}
        initialSort={sort}
        initialMax={max}
      />
    </div>
  );
}
