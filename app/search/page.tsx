import Link from "next/link";
import { APPS, LISTINGS, appHref, formatNumber, plural } from "@/lib/catalog";
import { CatalogView } from "@/components/CatalogView";
import { Icon, Logo } from "@/lib/icons";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  return {
    title: query ? `Поиск: ${query}` : "Поиск по каталогу",
    description: "Поиск игровых товаров, валюты, аккаунтов и подписок на Playerok.",
  };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const ql = query.toLowerCase();

  const SYNONYMS: Record<string, string[]> = {
    робукс: ["roblox"],
    роблокс: ["roblox"],
    вбаксы: ["fortnite"],
    "в-баксы": ["fortnite"],
    скины: ["cs2", "dota-2", "rust", "valorant"],
    донат: ["brawl-stars", "clash-of-clans", "clash-royale"],
    подписка: ["chatgpt", "claude", "spotify", "youtube", "telegram", "discord"],
    пополнение: ["steam", "telegram", "apple", "playstation", "xbox", "google-play"],
  };
  const synonymSlugs = Object.entries(SYNONYMS)
    .filter(([word]) => ql.length >= 3 && (ql.startsWith(word.slice(0, 4)) || word.startsWith(ql)))
    .flatMap(([, slugs]) => slugs);

  const apps = ql
    ? APPS.filter(
        (a) => synonymSlugs.includes(a.slug),
      ).concat(APPS.filter(
        (a) =>
          a.name.toLowerCase().includes(ql) ||
          a.slug.includes(ql) ||
          (a.unit ?? "").toLowerCase().includes(ql) ||
          ql.includes(a.slug.replace(/-/g, " "))
      ).filter((a) => !synonymSlugs.includes(a.slug)))
    : [];
  const listings = ql
    ? LISTINGS.filter(
        (l) =>
          l.title.toLowerCase().includes(ql) ||
          l.appName.toLowerCase().includes(ql) ||
          l.categoryName.toLowerCase().includes(ql) ||
          l.sellerSlug.toLowerCase().includes(ql) ||
          apps.some((a) => a.slug === l.appSlug)
      )
    : [];

  return (
    <div className="container-page pt-5">
      <form action="/search" className="mb-3 flex items-center gap-2 md:hidden">
        <div className="flex h-11 flex-1 items-center gap-2 rounded-full bg-soft px-3.5">
          <Icon name="search" size={17} className="text-ink-3" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Игра, товар или услуга"
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
            aria-label="Поисковый запрос"
          />
        </div>
        <button type="submit" className="btn btn-primary h-11 px-4 text-[13px]">Найти</button>
      </form>
      <h1 className="text-[22px] font-extrabold tracking-[-.02em] sm:text-[24px]">
        {query ? <>Результаты по запросу «{query}»</> : "Поиск по каталогу"}
      </h1>
      <p className="text-[13px] text-ink-2 mt-0.5">
        Найдено {`${formatNumber(listings.length)} ${plural(listings.length, ["товар", "товара", "товаров"])} и ${apps.length} ${plural(apps.length, ["игра/приложение", "игры/приложения", "игр/приложений"])}`}
      </p>

      {apps.length > 0 && (
        <div className="card p-3 mt-3">
          <div className="text-[11px] font-bold uppercase tracking-wide text-ink-3 mb-2">Игры и приложения</div>
          <div className="flex gap-2 flex-wrap">
            {apps.slice(0, 10).map((a) => (
              <Link key={a.slug} href={appHref(a)} className="flex items-center gap-2 rounded-xl border border-line px-2.5 py-1.5 hover:bg-soft">
                <Logo slug={a.slug} glyph={a.glyph} colors={a.colors} size={26} />
                <span className="text-[12.5px] font-semibold">{a.name}</span>
                <Icon name="chevron-right" size={13} className="text-ink-3" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {query && listings.length === 0 && apps.length === 0 && (
        <div className="card mt-4 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-ink-3"><Icon name="search" size={24} /></div>
          <div className="mt-2 text-[15px] font-bold">Ничего не найдено по запросу «{query}»</div>
          <p className="mt-1 text-[12.5px] text-ink-2">Проверьте написание или посмотрите популярные запросы ниже.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {["Robux", "В-баксы", "Steam", "ChatGPT"].map((t) => (
              <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="chip !py-1.5 !px-3 !text-[12px]">{t}</Link>
            ))}
          </div>
        </div>
      )}

      {query ? (
        <CatalogView
          base={listings}
          title={`Поиск: ${query}`}
          breadcrumbs={[{ label: "Главная", href: "/" }, { label: "Поиск" }]}
        />
      ) : (
        <div className="mt-4">
          <div className="card p-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-soft text-ink-3"><Icon name="search" size={28} /></div>
            <div className="mt-3 text-[15px] font-bold">Введите запрос в поиске</div>
            <p className="mt-1 text-[13px] text-ink-2">Например: «В-баксы», «Roblox», «ChatGPT», «скины CS2».</p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {["Robux", "В-баксы", "ChatGPT Plus", "Steam", "Genshin Impact", "Brawl Pass", "CS2 скины", "Telegram Stars"].map((t) => (
                <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} className="chip !py-1.5 !px-3 !text-[12px]">{t}</Link>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {APPS.filter((a) => a.popular).slice(0, 9).map((a) => (
              <Link key={a.slug} href={appHref(a)} className="card flex items-center gap-3 p-3 hover:bg-soft">
                <Logo slug={a.slug} glyph={a.glyph} colors={a.colors} size={38} />
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-bold">{a.name}</div>
                  <div className="truncate text-[11px] text-ink-3">{a.categories.slice(0, 2).map((c) => c.replace(/-/g, " ")).join(" · ")}</div>
                </div>
                <Icon name="chevron-right" size={15} className="ml-auto text-ink-3" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
