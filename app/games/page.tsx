import { APPS, appHref, CATEGORIES, plural } from "@/lib/catalog";
import { AppTile } from "@/components/ListingCard";

export const metadata = { title: "Все игры и приложения" };

export default function GamesPage() {
  const groups = [
    { id: "games", title: "Игры", items: APPS.filter((a) => a.kind === "game") },
    { id: "mobile", title: "Мобильные игры", items: APPS.filter((a) => a.kind === "mobile") },
    { id: "apps", title: "Приложения", items: APPS.filter((a) => a.kind === "app") },
  ];
  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Все игры и приложения</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">{`${APPS.length} ${plural(APPS.length, ["игра и сервис", "игры и сервиса", "игр и сервисов"])} · ${CATEGORIES.length} ${plural(CATEGORIES.length, ["категория", "категории", "категорий"])} товаров`}</p>
      {groups.map((g) => (
        <section key={g.id} id={g.id} className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-[18px]">{g.title}</h2>
            <span className="text-[12px] text-ink-3">{g.items.length}</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-9 gap-y-4 gap-x-2">
            {g.items.map((a) => (
              <AppTile key={a.slug} slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} size={72} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
