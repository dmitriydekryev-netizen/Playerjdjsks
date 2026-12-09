"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LISTINGS, Listing, CATEGORIES, CATEGORY_NAMES, formatNumber, plural } from "@/lib/catalog";
import { Icon } from "@/lib/icons";
import { ListingCard } from "./ListingCard";
import { useStore } from "@/lib/store";

type Props = {
  base: Listing[];
  title: string;
  categorySlug?: string;
  appSlug?: string;
  breadcrumbs?: { label: string; href?: string }[];
  tabs?: { slug: string; name: string; count: number; href: string }[];
  activeTab?: string;
  initialSort?: string;
  initialMax?: number;
  initialMin?: number;
};

type Sort = "popular" | "new" | "cheap" | "expensive" | "discount" | "reviews";

const SORTS: { id: Sort; label: string }[] = [
  { id: "popular", label: "По популярности" },
  { id: "new", label: "Сначала новые" },
  { id: "cheap", label: "Сначала дешёвые" },
  { id: "expensive", label: "Сначала дорогие" },
  { id: "discount", label: "По размеру скидки" },
  { id: "reviews", label: "По отзывам" },
];

const filtersMeta = [
  { key: "delivery", label: "Получение", options: ["auto", "manual"], render: (v: string) => (v === "auto" ? "Автовыдача" : "Вручную") },
  { key: "platform", label: "Платформа", options: ["PC", "Mobile", "PS", "Xbox", "Switch"] },
  { key: "region", label: "Регион", options: ["Любой регион", "Россия", "Казахстан", "Турция", "Европа"] },
] as const;

export function CatalogView(props: Props) {
  const { base, title, breadcrumbs = [], tabs, activeTab } = props;
  const [sort, setSort] = useState<Sort>((props.initialSort as Sort) || "popular");
  const [delivery, setDelivery] = useState<Set<string>>(new Set());
  const [platform, setPlatform] = useState<Set<string>>(new Set());
  const [region, setRegion] = useState<Set<string>>(new Set());
  const [onlyDiscount, setOnlyDiscount] = useState(props.initialSort === "discount");
  const [min, setMin] = useState<number>(props.initialMin ?? 0);
  const [max, setMax] = useState<number>(props.initialMax ?? 40000);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const perPage = 24;

  const filtered = useMemo(() => {
    let list = base.filter((l) => l.price >= min && l.price <= max);
    if (delivery.size) list = list.filter((l) => delivery.has(l.delivery));
    if (platform.size) list = list.filter((l) => platform.has(l.platform));
    if (region.size) list = list.filter((l) => region.has(l.region));
    if (onlyDiscount) list = list.filter((l) => l.discount > 0);
    switch (sort) {
      case "new": return [...list].sort((a, b) => b.createdAt - a.createdAt);
      case "cheap": return [...list].sort((a, b) => a.price - b.price);
      case "expensive": return [...list].sort((a, b) => b.price - a.price);
      case "discount": return [...list].sort((a, b) => b.discount - a.discount);
      case "reviews": return [...list].sort((a, b) => b.reviews - a.reviews);
      default: return [...list].sort((a, b) => b.popularity - a.popularity);
    }
  }, [base, sort, delivery, platform, region, onlyDiscount, min, max]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * perPage, current * perPage);

  const toggler = (set: Set<string>, setter: (s: Set<string>) => void) => (v: string) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    setter(next);
    setPage(1);
  };

  const reset = () => {
    setDelivery(new Set());
    setPlatform(new Set());
    setRegion(new Set());
    setOnlyDiscount(false);
    setMin(0);
    setMax(40000);
    setSort("popular");
    setPage(1);
  };

  return (
    <div className="mt-4">
      {breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 text-[12px] text-ink-3 mb-2 flex-wrap">
          <Link href="/" className="hover:text-brand-600">Главная</Link>
          {breadcrumbs.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <Icon name="chevron-right" size={12} />
              {b.href ? <Link href={b.href} className="hover:text-brand-600">{b.label}</Link> : <span className="text-ink-2">{b.label}</span>}
            </span>
          ))}
        </nav>
      )}

      {props.appSlug && (
        <div className="mb-3">
          <h1 className="font-extrabold text-[26px] sm:text-[30px] tracking-[-.02em]">{title}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {tabs?.map((t) => (
              <Link key={t.slug} href={t.href} className={`chip ${activeTab === t.slug ? "chip-active" : ""}`}>
                {t.name}
                <span className={activeTab === t.slug ? "text-white/60" : "text-ink-3"}>{t.count}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[248px_1fr] gap-6 items-start">
        {/* Sidebar filters */}
        <aside className="hidden lg:block sticky top-[86px]">
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-[14px] flex items-center gap-1.5"><Icon name="filter" size={16} /> Фильтры</span>
              <button onClick={reset} className="text-[12px] font-semibold text-brand-600 hover:underline">Сбросить</button>
            </div>

            <FilterGroup title="Цена, ₽">
              <div className="flex items-center gap-2">
                <input
                  value={min || ""}
                  onChange={(e) => { setMin(Number(e.target.value.replace(/\D/g, "")) || 0); setPage(1); }}
                  placeholder="от"
                  className="w-full h-9 rounded-lg border border-line px-2.5 text-[13px] outline-none focus:border-brand-400"
                  inputMode="numeric"
                />
                <span className="text-ink-3">—</span>
                <input
                  value={max === 40000 ? "" : max}
                  onChange={(e) => { setMax(Number(e.target.value.replace(/\D/g, "")) || 40000); setPage(1); }}
                  placeholder="до"
                  className="w-full h-9 rounded-lg border border-line px-2.5 text-[13px] outline-none focus:border-brand-400"
                  inputMode="numeric"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[[0, 300], [300, 1000], [1000, 3000], [3000, 40000]].map(([a, b]) => (
                  <button
                    key={a}
                    onClick={() => { setMin(a); setMax(b); setPage(1); }}
                    className={`text-[11px] font-semibold px-2 py-1 rounded-md border ${min === a && max === b ? "border-brand-500 text-brand-600 bg-brand-50" : "border-line text-ink-2"}`}
                  >
                    {a === 0 ? `до ${b}` : b === 40000 ? `от ${formatNumber(a)}` : `${formatNumber(a)}–${formatNumber(b)}`}
                  </button>
                ))}
              </div>
            </FilterGroup>

            <FilterGroup title="Получение">
              {["auto", "manual"].map((v) => (
                <Check key={v} label={v === "auto" ? "Автовыдача" : "Вручную"} checked={delivery.has(v)} onChange={() => toggler(delivery, setDelivery)(v)} />
              ))}
            </FilterGroup>

            <FilterGroup title="Платформа">
              {["PC", "Mobile", "PS", "Xbox", "Switch"].map((v) => (
                <Check key={v} label={v} checked={platform.has(v)} onChange={() => toggler(platform, setPlatform)(v)} />
              ))}
            </FilterGroup>

            <FilterGroup title="Регион">
              {["Любой регион", "Россия", "Казахстан", "Турция", "Европа"].map((v) => (
                <Check key={v} label={v} checked={region.has(v)} onChange={() => toggler(region, setRegion)(v)} />
              ))}
            </FilterGroup>

            <label className="flex items-center gap-2 text-[13px] font-medium cursor-pointer">
              <input type="checkbox" checked={onlyDiscount} onChange={(e) => { setOnlyDiscount(e.target.checked); setPage(1); }} className="accent-brand-500 w-4 h-4" />
              Только со скидкой
            </label>
          </div>

          <div className="card p-4 mt-3 bg-gradient-to-b from-brand-50 to-white">
            <div className="font-bold text-[13px]">Нашли дешевле?</div>
            <p className="text-[12px] text-ink-2 mt-1 leading-snug">Мы поможем найти нужный товар по лучшей цене.</p>
            <Link href="/help" className="btn btn-light-blue h-9 w-full mt-2 text-[12px]">Написать в поддержку</Link>
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] text-ink-2">
                Всего <b className="text-ink">{formatNumber(filtered.length)}</b> товаров
              </span>
              <button onClick={() => setShowMobileFilters(true)} className="lg:hidden chip !py-1.5 !px-3 !text-[12px]">
                <Icon name="filter" size={14} /> Фильтры
              </button>
              {[...delivery, ...platform, ...region].map((f) => (
                <span key={f} className="inline-flex items-center gap-1 text-[11px] font-semibold bg-brand-50 text-brand-600 px-2 py-1 rounded-md">
                  {f === "auto" ? "Автовыдача" : f === "manual" ? "Вручную" : f}
                </span>
              ))}
              {onlyDiscount && <span className="text-[11px] font-semibold bg-[#FDEFF3] text-bad px-2 py-1 rounded-md">Со скидкой</span>}
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center bg-soft rounded-lg p-0.5">
                <button onClick={() => setView("grid")} className={`w-8 h-8 rounded-md flex items-center justify-center ${view === "grid" ? "bg-white shadow-sm" : "text-ink-3"}`} aria-label="Сетка"><Icon name="grid" size={15} /></button>
                <button onClick={() => setView("list")} className={`w-8 h-8 rounded-md flex items-center justify-center ${view === "list" ? "bg-white shadow-sm" : "text-ink-3"}`} aria-label="Список"><Icon name="cards" size={15} /></button>
              </div>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value as Sort); setPage(1); }}
                className="h-9 rounded-lg border border-line bg-white px-2.5 text-[13px] font-medium outline-none"
              >
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="card p-10 text-center mt-4">
              <div className="text-[15px] font-bold">Ничего не найдено</div>
              <p className="text-[13px] text-ink-2 mt-1">Попробуйте изменить фильтры или сбросить их.</p>
              <button onClick={reset} className="btn btn-primary h-10 px-5 mt-3 text-[13px]">Сбросить фильтры</button>
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6 mt-4">
              {visible.map((l) => <ListingCard key={l.slug} listing={l} />)}
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              {visible.map((l) => (
                <div key={l.slug} className="card p-3 flex gap-3 hover-lift">
                  <div className="w-[84px] shrink-0"><ListingCard listing={l} /></div>
                  <div className="flex-1">
                    <div className="text-[13px] font-semibold line-clamp-2">{l.title}</div>
                    <div className="text-[12px] text-ink-2 mt-1">{l.appName} · {l.categoryName} · {l.region}</div>
                    <div className="text-[11px] text-ink-3 mt-1">{`${formatNumber(l.reviews)} ${plural(l.reviews, ["отзыв", "отзыва", "отзывов"])}`} · продавец {l.sellerSlug}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-8">
              <button onClick={() => setPage(Math.max(1, current - 1))} disabled={current === 1} className="w-9 h-9 rounded-lg border border-line disabled:opacity-40 flex items-center justify-center"><Icon name="chevron-left" size={16} /></button>
              {Array.from({ length: Math.min(7, totalPages) }).map((_, i) => {
                const start = Math.max(1, Math.min(current - 3, totalPages - 6));
                const p = start + i;
                if (p > totalPages) return null;
                return (
                  <button key={p} onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`w-9 h-9 rounded-lg text-[13px] font-semibold border ${p === current ? "bg-brand-500 text-white border-brand-500" : "border-line hover:bg-soft"}`}>{p}</button>
                );
              })}
              <button onClick={() => setPage(Math.min(totalPages, current + 1))} disabled={current === totalPages} className="w-9 h-9 rounded-lg border border-line disabled:opacity-40 flex items-center justify-center"><Icon name="chevron-right" size={16} /></button>
            </div>
          )}
        </div>
      </div>

      {showMobileFilters && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilters(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-auto bg-white rounded-t-3xl p-4 fade-up">
            <div className="flex items-center justify-between mb-2">
              <span className="font-extrabold text-[16px]">Фильтры</span>
              <button onClick={() => setShowMobileFilters(false)} className="p-1"><Icon name="close" size={20} /></button>
            </div>
            <div className="text-[12px] font-bold mb-1.5">Цена, ₽</div>
            <div className="flex items-center gap-2">
              <input value={min || ""} onChange={(e) => { setMin(Number(e.target.value.replace(/\D/g, "")) || 0); setPage(1); }} placeholder="от" className="w-full h-10 rounded-lg border border-line px-2.5 text-[13px] outline-none" inputMode="numeric" />
              <span className="text-ink-3">—</span>
              <input value={max === 40000 ? "" : max} onChange={(e) => { setMax(Number(e.target.value.replace(/\D/g, "")) || 40000); setPage(1); }} placeholder="до" className="w-full h-10 rounded-lg border border-line px-2.5 text-[13px] outline-none" inputMode="numeric" />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <div className="text-[12px] font-bold mb-1.5">Получение</div>
                {["auto", "manual"].map((v) => (
                  <Check key={v} label={v === "auto" ? "Автовыдача" : "Вручную"} checked={delivery.has(v)} onChange={() => toggler(delivery, setDelivery)(v)} />
                ))}
              </div>
              <div>
                <div className="text-[12px] font-bold mb-1.5">Платформа</div>
                {["PC", "Mobile", "PS", "Xbox", "Switch"].map((v) => (
                  <Check key={v} label={v} checked={platform.has(v)} onChange={() => toggler(platform, setPlatform)(v)} />
                ))}
              </div>
            </div>
            <div className="mt-3">
              <div className="text-[12px] font-bold mb-1.5">Регион</div>
              <div className="flex flex-wrap gap-1.5">
                {["Любой регион", "Россия", "Казахстан", "Турция", "Европа"].map((v) => (
                  <button key={v} onClick={() => toggler(region, setRegion)(v)} className={`chip !py-1.5 !px-3 !text-[12px] ${region.has(v) ? "chip-active" : ""}`}>{v}</button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-[13px] font-medium mt-3">
              <input type="checkbox" checked={onlyDiscount} onChange={(e) => { setOnlyDiscount(e.target.checked); setPage(1); }} className="accent-brand-500 w-4 h-4" />
              Только со скидкой
            </label>
            <div className="flex gap-2 mt-4">
              <button onClick={reset} className="btn btn-ghost h-11 flex-1 text-[13px]">Сбросить</button>
              <button onClick={() => setShowMobileFilters(false)} className="btn btn-primary h-11 flex-1 text-[13px]">Показать {filtered.length}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-3 border-t border-line first:border-0 first:pt-0">
      <div className="font-bold text-[12.5px] mb-2">{title}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2 text-[13px] cursor-pointer select-none">
      <input type="checkbox" checked={checked} onChange={onChange} className="accent-brand-500 w-4 h-4" />
      <span className={checked ? "font-semibold" : ""}>{label}</span>
    </label>
  );
}
