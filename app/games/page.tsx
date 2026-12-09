import Link from "next/link";
import { APPS, appHref, categoriesForApp, listeningCount, plural, formatNumber } from "@/lib/catalog";
import { AppTile } from "@/components/ListingCard";
import { Icon } from "@/lib/icons";

export const metadata = {
  title: "Все игры и приложения — каталог Playerok",
  description:
    "Полный список игр, мобильных игр и сервисов на Playerok: Roblox, Fortnite, Brawl Stars, Genshin Impact, Steam, ChatGPT и другие. Валюта, донат, аккаунты и подписки с гарантией.",
  alternates: { canonical: "/games" },
};

export default function GamesPage() {
  const groups = [
    { id: "games", title: "Игры", items: APPS.filter((a) => a.kind === "game") },
    { id: "mobile", title: "Мобильные игры", items: APPS.filter((a) => a.kind === "mobile") },
    { id: "apps", title: "Приложения и сервисы", items: APPS.filter((a) => a.kind === "app") },
  ];

  return (
    <div className="container-page pt-4 sm:pt-5">
      <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-ink-3">
        <Link href="/" className="hover:text-brand-600">Главная</Link>
        <Icon name="chevron-right" size={12} />
        <span className="text-ink-2">Игры и приложения</span>
      </nav>
      <h1 className="mt-1 text-[24px] font-extrabold tracking-[-.02em] sm:text-[30px]">Все игры и приложения</h1>
      <p className="mt-0.5 text-[12.5px] text-ink-2 sm:text-[13px]">
        {`${APPS.length} ${plural(APPS.length, ["направление", "направления", "направлений"])} · валюта, донат, аккаунты, подписки и услуги с гарантией сделки`}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="chip !px-3 !py-1.5 !text-[12.5px]">
            {g.title} <span className="text-ink-3">{g.items.length}</span>
          </a>
        ))}
      </div>

      {groups.map((g) => (
        <section key={g.id} id={g.id} className="mt-6 scroll-mt-24">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[17px] font-extrabold tracking-[-.02em] sm:text-[19px]">{g.title}</h2>
            <span className="text-[12px] text-ink-3">{g.items.length}</span>
          </div>
          <div className="grid grid-cols-4 gap-x-2 gap-y-4 xs:grid-cols-4 sm:grid-cols-6 lg:grid-cols-9">
            {g.items.map((a) => (
              <AppTile key={a.slug} slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} size={64} />
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.slice(0, 6).map((a) => (
              <Link key={a.slug} href={appHref(a)} className="card flex items-center gap-2.5 p-2.5 hover:bg-soft">
                <AppTile slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12.5px] font-bold">{a.name}</div>
                  <div className="truncate text-[11px] text-ink-3">
                    {`${categoriesForApp(a).length} ${plural(categoriesForApp(a).length, ["категория", "категории", "категорий"])} · ${formatNumber(listeningCount(a.slug))} товаров`}
                  </div>
                </div>
                <Icon name="chevron-right" size={15} className="text-ink-3" />
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className="card mt-8 p-4 sm:p-5">
        <h2 className="text-[16px] font-extrabold">Не нашли свою игру?</h2>
        <p className="mt-1 text-[12.5px] text-ink-2">
          Напишите в поддержку — добавим направление в каталог или подскажем продавца, у которого есть нужный товар.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/chats" className="btn btn-primary h-10 px-4 text-[12.5px]">Написать в поддержку</Link>
          <Link href="/seller" className="btn btn-outline h-10 px-4 text-[12.5px]">Стать продавцом</Link>
        </div>
      </section>
    </div>
  );
}
