import Link from "next/link";
import { notFound } from "next/navigation";
import { APP_BY_SLUG, APPS, CATEGORY_ACCUSATIVE, LISTINGS, plural, categoriesForApp, listingsForApp, totalListingsForApp, formatNumber } from "@/lib/catalog";
import { CatalogView } from "@/components/CatalogView";
import { BrandMark, Icon, Logo } from "@/lib/icons";

export function generateStaticParams() {
  return APPS.slice(0, 10).flatMap((a) =>
    a.categories.slice(0, 3).map((c) => ({ slug: a.slug, category: c }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; category: string }> }) {
  const { slug, category } = await params;
  const app = APP_BY_SLUG[slug];
  if (!app) return { title: "Игра не найдена" };
  const cat = categoriesForApp(app).find((c) => c.slug === category);
  return { title: `${cat?.name ?? "Товары"} для ${app.name} — купить недорого` };
}

export default async function AppCategoryPage({ params }: { params: Promise<{ slug: string; category: string }> }) {
  const { slug, category } = await params;
  const app = APP_BY_SLUG[slug];
  if (!app) notFound();
  const cats = categoriesForApp(app);
  const active = cats.find((c) => c.slug === category) ?? cats[0];
  const listings = listingsForApp(slug, active.slug);
  const others = APPS.filter((a) => a.slug !== slug && a.kind === app.kind).slice(0, 12);

  return (
    <div className="container-page">
      <div className="rounded-[22px] overflow-hidden mt-4 relative" style={{ background: `linear-gradient(120deg, ${app.colors[0]}, ${app.colors[1]})` }}>
        <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(circle at 85% 20%, #fff 0%, transparent 45%)" }} />
        <div className="relative p-5 sm:p-8 flex items-center gap-4 sm:gap-6">
          <Logo slug={app.slug} glyph={app.glyph} colors={app.colors} size={84} className="ring-4 ring-white/30" />
          <div className="min-w-0 flex-1">
            <h1 className="text-white font-extrabold text-[24px] sm:text-[32px] tracking-[-.02em] leading-tight">{app.name}</h1>
            <p className="text-white/85 text-[12px] sm:text-[14px] mt-1">
              {`${formatNumber(totalListingsForApp(app.slug))} ${plural(totalListingsForApp(app.slug), ["товар", "товара", "товаров"])} · ${cats.length} ${plural(cats.length, ["категория", "категории", "категорий"])} · автовыдача 24/7`}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {app.platforms.map((p) => (
                <span key={p} className="text-[11px] font-semibold text-white bg-white/20 backdrop-blur px-2 py-0.5 rounded-md">{p}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="relative px-5 sm:px-8 pb-4 flex flex-wrap gap-2">
          {cats.map((c) => (
            <Link
              key={c.slug}
              href={`/app/${app.slug}/${c.slug}`}
              className={`text-[12.5px] font-semibold px-3 py-1.5 rounded-lg transition ${
                c.slug === active.slug ? "bg-white text-ink" : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {c.name} <span className="opacity-60">{c.count}</span>
            </Link>
          ))}
        </div>
      </div>

      <CatalogView
        key={active.slug}
        base={listings}
        title={`${active.name} для ${app.name}`}
        appSlug={app.slug}
        activeTab={active.slug}
        breadcrumbs={[{ label: "Каталог", href: "/catalog" }, { label: app.name, href: `/app/${app.slug}/${cats[0].slug}` }, { label: active.name }]}
        tabs={cats.map((c) => ({ slug: c.slug, name: c.name, count: c.count, href: `/app/${app.slug}/${c.slug}` }))}
      />

      <section className="mt-10">
        <h2 className="font-extrabold text-[18px] mb-3">Другие {app.kind === "mobile" ? "мобильные игры" : app.kind === "app" ? "приложения" : "игры"}</h2>
        <div className="scroll-x hide-scrollbar pb-2">
          {others.map((a) => (
            <Link key={a.slug} href={`/app/${a.slug}/${a.categories[0]}`} className="flex flex-col items-center gap-1.5 w-[84px] shrink-0 group">
              <span className="rounded-[18px] flex items-center justify-center text-white font-black shadow-sm group-hover:scale-105 transition" style={{ width: 64, height: 64, background: `linear-gradient(145deg, ${a.colors[0]}, ${a.colors[1]})`, fontSize: 24 }}>
                <BrandMark slug={a.slug} size={18} color="#fff" />
              </span>
              <span className="text-[11px] text-center leading-tight line-clamp-1 w-full">{a.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card p-6 mt-8">
        <h2 className="font-extrabold text-[17px]">Как купить {CATEGORY_ACCUSATIVE[active.slug] ?? active.name.toLowerCase()} для {app.name}</h2>
        <div className="mt-4 grid sm:grid-cols-3 gap-4">
          {[
            { n: 1, t: "Выберите товар", d: "Сравните цены, продавцов и отзывы. Обратите внимание на метку «Автовыдача»." },
            { n: 2, t: "Оплатите безопасно", d: "Деньги замораживаются на счёте Playerok и переводятся продавцу только после получения товара." },
            { n: 3, t: "Получите и подтвердите", d: "Проверьте товар и нажмите «Подтвердить получение». Если что-то не так — откройте спор." },
          ].map((s) => (
            <div key={s.n} className="flex gap-3">
              <span className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-extrabold flex items-center justify-center shrink-0">{s.n}</span>
              <div>
                <div className="font-bold text-[14px]">{s.t}</div>
                <p className="text-[12px] text-ink-2 mt-1 leading-relaxed">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 bg-soft rounded-lg px-2.5 py-1.5"><Icon name="shield" size={13} className="text-good" /> Гарантия сделки</span>
          <span className="inline-flex items-center gap-1 bg-soft rounded-lg px-2.5 py-1.5"><Icon name="refresh" size={13} className="text-brand-600" /> Возврат при проблемах</span>
          <span className="inline-flex items-center gap-1 bg-soft rounded-lg px-2.5 py-1.5"><Icon name="bolt" size={13} className="text-warn" /> Выдача от 1 минуты</span>
        </div>
      </section>
    </div>
  );
}
