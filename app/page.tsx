import Link from "next/link";
import { APPS, CATEGORIES, LISTINGS, SELLERS, formatNumber, appHref, listingHref, plural } from "@/lib/catalog";
import { AppStrip, CategoryRow, HeroSlider, PromoCards, ProductRow, SectionHead, TopUpWidget, TrendingBlock } from "@/components/HomeBlocks";
import { AppTile, ListingCard } from "@/components/ListingCard";
import { Icon, Stars } from "@/lib/icons";

export const revalidate = 60;

export default function HomePage() {
  const POPULAR_APPS = new Set(APPS.filter((a) => a.popular).map((a) => a.slug));
  const discount = [...LISTINGS]
    .filter((l) => l.discount >= 20 && POPULAR_APPS.has(l.appSlug) && l.price >= 99)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 8);
  const bestsellers = [...LISTINGS]
    .filter((l) => POPULAR_APPS.has(l.appSlug))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 8);
  const fresh = [...LISTINGS].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  const cheap = [...LISTINGS].sort((a, b) => a.price - b.price).slice(0, 8);

  const trendingApps = APPS.filter((a) => a.popular).slice(0, 6);
  const listingsByApp: Record<string, typeof LISTINGS> = {};
  trendingApps.forEach((a) => {
    listingsByApp[a.slug] = [...LISTINGS]
      .filter((l) => l.appSlug === a.slug)
      .sort((x, y) => y.popularity - x.popularity)
      .slice(0, 2);
  });

  const games = APPS.filter((a) => a.kind === "game");
  const mobile = APPS.filter((a) => a.kind === "mobile");
  const appsList = APPS.filter((a) => a.kind === "app");

  return (
    <div className="container-page pt-4">
      <HeroSlider />
      <AppStrip />
      <TopUpWidget />
      <CategoryRow />
      <PromoCards />

      <TrendingBlock apps={trendingApps} listingsByApp={listingsByApp} />

      <section className="mt-8">
        <SectionHead title="Хиты продаж" icon="fire" href="/catalog?sort=popular" count={LISTINGS.length} />
        <ProductRow listings={bestsellers} />
      </section>

      <section className="mt-8">
        <SectionHead title="Скидки недели" icon="tag" href="/catalog?sort=discount" subtitle="до –90% на игровые товары" />
        <ProductRow listings={discount} />
      </section>

      <section className="mt-8">
        <SectionHead title="Новинки" icon="bolt" href="/catalog?sort=new" />
        <ProductRow listings={fresh} />
      </section>

      <section className="mt-8">
        <SectionHead title="Игры" icon="grid" href="/games" count={games.length} />
        <div className="scroll-x hide-scrollbar pb-2">
          {games.map((a) => (
            <AppTile key={a.slug} slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} size={76} />
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionHead title="Мобильные игры" icon="bolt" href="/games#mobile" count={mobile.length} />
        <div className="scroll-x hide-scrollbar pb-2">
          {mobile.map((a) => (
            <AppTile key={a.slug} slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} size={76} />
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionHead title="Приложения" icon="grid" href="/games#apps" count={appsList.length} />
        <div className="scroll-x hide-scrollbar pb-2">
          {appsList.map((a) => (
            <AppTile key={a.slug} slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} size={76} />
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-[24px] gradient-hero p-6 sm:p-8 text-white relative overflow-hidden">
        <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="relative grid lg:grid-cols-3 gap-6">
          {[
            { icon: "shield" as const, title: "Гарантия сделки", text: "Деньги хранятся у Playerok и переводятся продавцу только после подтверждения получения товара." },
            { icon: "bolt" as const, title: "Автовыдача 24/7", text: "Тысячи товаров выдаются роботом сразу после оплаты — без ожидания ответа продавца." },
            { icon: "chat" as const, title: "Поддержка в чате", text: "Спорные ситуации решаем в течение 24 часов. Возврат средств, если товар не получен." },
          ].map((f) => (
            <div key={f.title} className="flex gap-3">
              <span className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Icon name={f.icon} size={20} />
              </span>
              <div>
                <div className="font-bold text-[15px]">{f.title}</div>
                <p className="text-white/80 text-[12.5px] leading-relaxed mt-1">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionHead title="Дешевле 300 ₽" icon="wallet" href="/catalog?max=300" subtitle="выгодные покупки" />
        <ProductRow listings={cheap} />
      </section>

      <section className="mt-10">
        <SectionHead title="Проверенные продавцы" icon="verified" href="/sellers" count={SELLERS.length} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SELLERS.slice(0, 8).map((s) => (
            <Link key={s.slug} href={`/profile/${s.slug}/products`} className="card p-4 hover-lift">
              <div className="flex items-center gap-3">
                <span
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-[18px] shrink-0"
                  style={{ background: `linear-gradient(145deg, ${s.color[0]}, ${s.color[1]})` }}
                >
                  {s.glyph}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-[14px] flex items-center gap-1 truncate">
                    {s.name}
                    {s.verified && <Icon name="verified" size={14} className="text-brand-500 shrink-0" />}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Stars value={s.rating} size={11} />
                    <span className="text-[11px] text-ink-3">{`${formatNumber(s.reviews)} ${plural(s.reviews, ["отзыв", "отзыва", "отзывов"])}`}</span>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-[12px] text-ink-2 line-clamp-2 leading-snug">{s.description}</p>
              <div className="mt-2 flex items-center gap-2 text-[11px]">
                {s.auto && <span className="bg-[#E8F7EE] text-good font-bold px-2 py-0.5 rounded-md">Автовыдача</span>}
                {s.online ? <span className="text-ink-3 inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-good" /> онлайн</span> : <span className="text-ink-3">был(а) недавно</span>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10 grid lg:grid-cols-3 gap-3">
        <Link href="/catalog?category=keys" className="card p-5 hover-lift flex items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name="lock" size={26} /></span>
          <div>
            <div className="font-extrabold text-[16px]">Ключи и лицензии</div>
            <p className="text-[12px] text-ink-2 mt-0.5">Steam, Epic, Xbox, PlayStation — официальные ключи</p>
          </div>
        </Link>
        <Link href="/catalog?category=boost" className="card p-5 hover-lift flex items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-[#FFF4E8] text-warn flex items-center justify-center"><Icon name="trophy" size={26} /></span>
          <div>
            <div className="font-extrabold text-[16px]">Буст и обучение</div>
            <p className="text-[12px] text-ink-2 mt-0.5">Прокачка ранга и персональные тренировки</p>
          </div>
        </Link>
        <Link href="/catalog?category=skins" className="card p-5 hover-lift flex items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-[#FDEFF3] text-bad flex items-center justify-center"><Icon name="fire" size={26} /></span>
          <div>
            <div className="font-extrabold text-[16px]">Скины CS2 и Dota 2</div>
            <p className="text-[12px] text-ink-2 mt-0.5">Трейд в течение 5 минут, защита от бана</p>
          </div>
        </Link>
      </section>

      <section className="mt-10">
        <SectionHead title="Популярные категории" icon="grid" />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/catalog?category=${c.slug}`} className="chip">
              {c.iconName && <Icon name={c.iconName as never} size={15} className="opacity-70" />}
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
