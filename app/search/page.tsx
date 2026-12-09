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
      <h1 className="font-extrabold text-[24px] tracking-[-.02em]">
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

      {query ? (
        <CatalogView
          base={listings}
          title={`Поиск: ${query}`}
          breadcrumbs={[{ label: "Главная", href: "/" }, { label: "Поиск" }]}
        />
      ) : (
        <div className="card p-10 mt-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-soft mx-auto flex items-center justify-center text-ink-3"><Icon name="search" size={28} /></div>
          <div className="mt-3 font-bold text-[15px]">Введите запрос в поиске сверху</div>
          <p className="text-[13px] text-ink-2 mt-1">Например: «В-баксы», «Roblox», «ChatGPT», «скины CS2».</p>
        </div>
      )}
    </div>
  );
}
