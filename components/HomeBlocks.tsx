"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { APPS, AppItem, CATEGORIES, LISTINGS, Listing, formatPrice, appHref, listingHref } from "@/lib/catalog";
import { BrandMark, Icon, Logo } from "@/lib/icons";
import { AppTile, ListingCard, ProductImage } from "./ListingCard";
import { useStore } from "@/lib/store";

/* ------------------------------- Hero slider ------------------------------ */

const SLIDES = [
  {
    image: "/img/hero-apps.jpg",
    eyebrow: "Playerok",
    title: "ТОПОВЫЕ\nПРИЛОЖЕНИЯ",
    subtitle: "ЛУЧШИЕ СЕРВИСЫ В ОДНОМ МЕСТЕ!",
    cta: { label: "Смотреть приложения", href: "/catalog?category=subscriptions" },
    dark: true,
  },
  {
    image: "/img/promo-discounts.jpg",
    eyebrow: "Скидки до 90%",
    title: "РАСПРОДАЖА\nИГРОВОЙ ВАЛЮТЫ",
    subtitle: "УСПЕЙ КУПИТЬ ПО НИЗКОЙ ЦЕНЕ",
    cta: { label: "К скидкам", href: "/catalog?sort=discount" },
    dark: true,
  },
  {
    image: "/img/promo-giveaway.jpg",
    eyebrow: "Розыгрыш",
    title: "БОЛЬШЕ РАДОСТИ\nНА PLAYEROK",
    subtitle: "ПОКУПАЙ · ПОЛУЧАЙ ТОКЕНЫ · УЧАСТВУЙ",
    cta: { label: "Участвовать", href: "/giveaways" },
    dark: true,
  },
];

export function HeroSlider() {
  const [idx, setIdx] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    timer.current = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 6500);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);
  const go = (i: number) => {
    setIdx((i + SLIDES.length) % SLIDES.length);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => setIdx((p) => (p + 1) % SLIDES.length), 6500);
  };
  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[22px] bg-ink h-[190px] sm:h-[260px] lg:h-[310px]">
        {SLIDES.map((s, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: i === idx ? 1 : 0, pointerEvents: i === idx ? "auto" : "none" }}
          >
            <img src={s.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div
              className="absolute inset-0"
              style={{ background: "linear-gradient(90deg, rgba(6,18,64,.72) 0%, rgba(10,30,95,.45) 45%, rgba(10,30,95,.05) 70%)" }}
            />
            <div className="relative h-full flex flex-col justify-center px-6 sm:px-12 lg:px-20 max-w-[620px]">
              <span className="text-white/85 text-[11px] sm:text-[13px] font-bold uppercase tracking-[.18em]">{s.eyebrow}</span>
              <h1 className="mt-2 text-white font-black leading-[1.02] tracking-[-.02em] whitespace-pre-line text-[26px] sm:text-[40px] lg:text-[50px]">
                {s.title}
              </h1>
              <p className="mt-2 text-white/90 font-bold text-[10px] sm:text-[13px] tracking-wide">{s.subtitle}</p>
              <Link
                href={s.cta.href}
                className="mt-4 sm:mt-6 btn bg-white text-ink h-10 px-5 text-[13px] w-fit hover:bg-brand-50"
              >
                {s.cta.label} <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          </div>
        ))}
        <button
          onClick={() => go(idx - 1)}
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 items-center justify-center hover:bg-white"
          aria-label="Предыдущий слайд"
        >
          <Icon name="chevron-left" size={18} />
        </button>
        <button
          onClick={() => go(idx + 1)}
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 items-center justify-center hover:bg-white"
          aria-label="Следующий слайд"
        >
          <Icon name="chevron-right" size={18} />
        </button>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              className={`h-1.5 rounded-full transition-all ${i === idx ? "w-6 bg-white" : "w-1.5 bg-white/50"}`}
              aria-label={`Слайд ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- App strip -------------------------------- */

export function AppStrip() {
  const popular = APPS.filter((a) => a.popular).slice(0, 18);
  return (
    <section className="mt-6">
      <div className="scroll-x hide-scrollbar pb-1">
        {popular.map((a) => (
          <AppTile key={a.slug} slug={a.slug} name={a.name} glyph={a.glyph} colors={a.colors} href={appHref(a)} />
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- Top-up widget ------------------------------ */

const TOPUP_TABS = ["Steam", "PlayStation", "Roblox", "Telegram", "Free Fire"];
const CURRENCIES = [
  { code: "₽", label: "Рубли", rate: 1 },
  { code: "$", label: "Доллары", rate: 0.011 },
  { code: "₺", label: "Лиры", rate: 0.4 },
] as const;

export function TopUpWidget() {
  const { addToCart, pushToast, applyPromo, state } = useStore();
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [amount, setAmount] = useState(1000);
  const [login, setLogin] = useState("");
  const [currency, setCurrency] = useState(0);
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const applied = !!state.promo;

  const commission = applied ? 0 : 0.05;
  const total = Math.round(amount * (1 + commission));
  const tokens = Math.round(total * 0.2);

  const apps = TOPUP_TABS.map((name) => APPS.find((a) => a.name === name) || APPS[0]);

  const pay = () => {
    const app = apps[tab];
    const listing =
      LISTINGS.find((l) => l.appSlug === app.slug && l.categorySlug === "top-up") ??
      LISTINGS.find((l) => l.appSlug === app.slug) ??
      LISTINGS[0];
    if (login.trim()) localStorage.setItem("playerok-topup-login", login.trim());
    addToCart(listing.slug);
    router.push("/checkout");
  };

  return (
    <section className="mt-6 rounded-[22px] bg-soft border border-line p-3 sm:p-4">
      <div className="flex gap-3 flex-col lg:flex-row">
        <div className="lg:w-[150px] shrink-0">
          <div className="flex lg:flex-col gap-2">
            <span className="hidden lg:inline bg-brand-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md mb-1 w-fit">Новое</span>
            <div className="flex lg:flex-col gap-1.5 overflow-x-auto hide-scrollbar">
              {apps.map((a, i) => (
                <button
                  key={a.slug}
                  onClick={() => setTab(i)}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition ${
                    i === tab ? "ring-2 ring-brand-500 ring-offset-2" : "opacity-70 hover:opacity-100"
                  }`}
                  style={{ background: `linear-gradient(145deg, ${a.colors[0]}, ${a.colors[1]})` }}
                >
                  <BrandMark slug={a.slug} size={20} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 rounded-2xl bg-white p-4">
          <div className="flex flex-col xl:flex-row xl:items-center gap-4">
            <div className="xl:w-[190px]">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[19px] tracking-tight">Пополнить {TOPUP_TABS[tab]}</span>
                <span className="bg-[#E8F1FF] text-brand-600 text-[11px] font-extrabold px-1.5 py-0.5 rounded-md">5%</span>
              </div>
              {applied ? (
                <div className="mt-1 text-[12px] font-semibold text-good inline-flex items-center gap-1">
                  Промокод {state.promo}: комиссия 0%
                </div>
              ) : (
                <button
                  onClick={() => setPromoOpen((v) => !v)}
                  className="mt-1 text-[12px] font-semibold text-brand-600 inline-flex items-center gap-1 hover:underline"
                >
                  Ввести промокод <Icon name="chevron-right" size={12} />
                </button>
              )}
              {promoOpen && !applied && (
                <div className="mt-1.5 flex gap-1.5">
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="PLAYEROK"
                    className="h-8 w-[110px] rounded-lg border border-line px-2 text-[12px] uppercase outline-none focus:border-brand-400"
                  />
                  <button
                    onClick={() => {
                      if (!promoInput.trim()) return pushToast("Введите промокод", "err");
                      applyPromo(promoInput);
                      setPromoOpen(false);
                    }}
                    className="btn btn-outline h-8 px-2.5 text-[11.5px]"
                  >
                    ОК
                  </button>
                </div>
              )}
              <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-ink-2 bg-soft rounded-lg px-2 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-good pulse-dot" /> Автовыдача Playerok
              </div>
            </div>

            <div className="flex-1 grid gap-2 sm:grid-cols-[1.2fr_1fr_auto] items-center">
              <label className="h-12 rounded-xl border border-line bg-white px-3 flex items-center gap-2 focus-within:border-brand-400">
                <input
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder={`Логин ${TOPUP_TABS[tab]}`}
                  className="flex-1 outline-none text-[14px] min-w-0"
                />
                <span className="text-ink-3" title="Ваш логин в сервисе"><Icon name="eye" size={15} /></span>
              </label>

              <div className="h-12 rounded-xl border border-line bg-white px-3 flex items-center gap-2">
                <div className="flex flex-col leading-none">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-ink-3">Сумма</span>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))}
                    className="w-full outline-none text-[14px] font-bold mt-0.5"
                    inputMode="numeric"
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  {CURRENCIES.map((c, i) => (
                    <button
                      key={c.code}
                      onClick={() => setCurrency(i)}
                      title={c.label}
                      aria-pressed={currency === i}
                      className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center transition ${
                        currency === i ? "bg-brand-500 text-white" : "bg-soft text-ink-2 hover:bg-line"
                      }`}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={pay}
                className="h-12 px-5 rounded-xl bg-brand-500 hover:bg-brand-600 transition text-white font-bold text-[14px] whitespace-nowrap"
              >
                Оплатить {formatPrice(total)}
                <span className="ml-1.5 text-[11px] font-semibold text-white/75">
                  ≈ {Math.round(total * CURRENCIES[currency].rate).toLocaleString("ru-RU")} {CURRENCIES[currency].code}
                </span>
              </button>
            </div>

            <div className="hidden xl:flex items-center gap-1.5 text-[12px] font-bold text-brand-600 whitespace-nowrap">
              <span className="w-5 h-5 rounded-full bg-brand-50 flex items-center justify-center">
                <Icon name="token" size={12} />
              </span>
              +{tokens}
              <span className="text-ink-3 font-medium">токенов</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- Category row ----------------------------- */

export function CategoryRow({ active }: { active?: string }) {
  return (
    <div className="flex items-center gap-2 mt-6 relative">
      <div className="scroll-x hide-scrollbar pr-10">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/catalog?category=${c.slug}`}
            className={`chip ${active === c.slug ? "chip-active" : ""}`}
          >
            {c.iconName && <Icon name={c.iconName as never} size={15} className="opacity-70" />}
            {c.name}
          </Link>
        ))}
      </div>
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent pointer-events-none" />
      <Link href="/catalog" className="hidden md:flex w-9 h-9 rounded-full bg-white border border-line items-center justify-center shrink-0 shadow-sm hover:bg-soft" aria-label="Все категории">
        <Icon name="chevron-right" size={16} />
      </Link>
    </div>
  );
}

/* ------------------------------- Promo cards ------------------------------ */

const PROMOS = [
  { image: "/img/promo-discounts.jpg", title: "Скидки", text: "Товары по скидке до –90%\nУспей купить по низкой цене!", href: "/catalog?sort=discount", color: "#C8103A" },
  { image: "/img/promo-reviews.jpg", title: "Отзывы", text: "Проверенные продавцы с отзывами\nКаждая сделка защищена!", href: "/reviews", color: "#0B36C4" },
  { image: "/img/promo-friends.jpg", title: "Зови друзей", text: "Делись ссылкой для приглашения —\nполучай 10% от их первой покупки", href: "/referral", color: "#0B7A3B" },
];

export function PromoCards() {
  return (
    <section className="mt-6">
      <div className="grid md:grid-cols-3 gap-3">
        {PROMOS.map((p) => (
          <Link
            key={p.title}
            href={p.href}
            className="group relative overflow-hidden rounded-[20px] h-[160px] sm:h-[180px]"
            style={{ background: p.color }}
          >
            <img src={p.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-95 transition-transform duration-500 group-hover:scale-[1.04]" />
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(90deg, ${p.color} 12%, ${p.color}dd 38%, transparent 72%)` }}
            />
            <div className="relative h-full p-5 flex flex-col justify-center max-w-[64%]">
              <div className="text-white font-black text-[22px] sm:text-[26px] leading-none tracking-tight">{p.title}</div>
              <p className="mt-1.5 text-white/90 text-[11px] sm:text-[12px] leading-snug whitespace-pre-line">{p.text}</p>
            </div>
            <span className="absolute right-4 bottom-4 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center text-ink group-hover:bg-white">
              <Icon name="chevron-right" size={17} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------- Section title row --------------------------- */

export function SectionHead({ title, icon, href, count, subtitle }: { title: string; icon?: string; href?: string; count?: number; subtitle?: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        {icon && <Icon name={icon as never} size={20} className="text-brand-600" />}
        <h2 className="font-extrabold text-[19px] sm:text-[21px] tracking-[-.02em]">{title}</h2>
        {subtitle && <span className="text-[12px] text-ink-3 hidden sm:inline">{subtitle}</span>}
      </div>
      {href && (
        <Link href={href} className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-2 hover:text-brand-600">
          {count != null ? count : "Все"} <Icon name="chevron-right" size={15} />
        </Link>
      )}
    </div>
  );
}

/* ----------------------------- Product carousel --------------------------- */

export function ProductRow({ listings, step = 4 }: { listings: Listing[]; step?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const w = card ? card.offsetWidth + 16 : 260;
    el.scrollBy({ left: dir * w * step, behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div ref={ref} className="scroll-x hide-scrollbar gap-4 pb-1">
        {listings.map((l) => (
          <div data-card key={l.slug} className="w-[168px] sm:w-[196px] lg:w-[calc((100%-48px)/4)] shrink-0">
            <ListingCard listing={l} />
          </div>
        ))}
      </div>
      <button
        onClick={() => scroll(1)}
        className="hidden lg:flex absolute -right-3 top-[38%] w-9 h-9 rounded-full bg-white border border-line shadow-md items-center justify-center hover:bg-soft"
        aria-label="Дальше"
      >
        <Icon name="chevron-right" size={17} />
      </button>
      <button
        onClick={() => scroll(-1)}
        className="hidden lg:flex absolute -left-3 top-[38%] w-9 h-9 rounded-full bg-white border border-line shadow-md items-center justify-center hover:bg-soft"
        aria-label="Назад"
      >
        <Icon name="chevron-left" size={17} />
      </button>
    </div>
  );
}

/* ------------------------- Trending app category row ---------------------- */

export function AppCategoryBlock({ app }: { app: AppItem }) {
  return (
    <div className="min-w-[220px]">
      <Link href={appHref(app)} className="flex items-center gap-2 mb-2 group">
        <Logo glyph={app.glyph} colors={app.colors} size={26} />
        <span className="text-[13px] font-bold group-hover:text-brand-600">{app.name}</span>
      </Link>
      <p className="text-[12px] text-ink-2 mb-1 leading-relaxed">
        {app.categories.slice(0, 2).map((c) => CATEGORIES.find((x) => x.slug === c)?.name).filter(Boolean).join(", ")}
      </p>
      <AppTile slug={app.slug} name={app.name} glyph={app.glyph} colors={app.colors} href={appHref(app)} size={44} />
    </div>
  );
}

/* ------------------- Trending apps with their best offers ------------------ */

export function TrendingBlock({ apps, listingsByApp }: { apps: AppItem[]; listingsByApp: Record<string, Listing[]> }) {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[19px] font-extrabold tracking-[-.02em] sm:text-[21px]">
          <Icon name="fire" size={20} className="text-warn" />
          Популярно сейчас
        </h2>
        <Link href="/games" className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink-2 hover:text-brand-600">
          Все игры <Icon name="chevron-right" size={15} />
        </Link>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {apps.map((a) => {
          const offers = (listingsByApp[a.slug] ?? []).slice(0, 2);
          if (!offers.length) return null;
          return (
            <div key={a.slug} className="rounded-2xl border border-line bg-white p-3">
              <Link href={appHref(a)} className="flex items-center gap-2.5 group">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] shadow-sm"
                  style={{ background: `linear-gradient(145deg, ${a.colors[0]}, ${a.colors[1]})` }}
                >
                  <BrandMark slug={a.slug} size={24} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-bold group-hover:text-brand-600">
                    {a.kind === "mobile" ? a.name : a.name}
                  </div>
                  <div className="truncate text-[11px] text-ink-3">
                    {a.categories.slice(0, 2).map((c) => CATEGORIES.find((x) => x.slug === c)?.name).filter(Boolean).join(" · ")}
                  </div>
                </div>
                <Icon name="chevron-right" size={16} className="text-ink-3" />
              </Link>
              <div className="mt-2 space-y-1.5">
                {offers.map((l) => (
                  <Link
                    key={l.slug}
                    href={listingHref(l)}
                    className="flex items-center gap-2 rounded-xl bg-soft p-1.5 transition hover:bg-brand-50"
                  >
                    <div className="w-9 shrink-0"><ProductImage listing={l} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-1 text-[11.5px] font-semibold">{l.title}</div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12.5px] font-extrabold">{formatPrice(l.price)}</span>
                        {l.discount > 0 && <span className="text-[10.5px] font-bold text-[#FF3B4A]">−{l.discount}%</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
