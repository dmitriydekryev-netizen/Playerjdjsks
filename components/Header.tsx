"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/lib/icons";
import { APPS, CATEGORIES, LISTINGS, formatNumber, formatPrice, appHref, listingHref } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { ThemeToggle } from "@/lib/theme";
import { Logo } from "@/lib/icons";

export function Header() {
  const { cartCount, state, markNotificationsRead, clearNotification } = useStore();
  const [q, setQ] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [openNotif, setOpenNotif] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const boxRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpenSearch(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setOpenNotif(false);
      if (profRef.current && !profRef.current.contains(e.target as Node)) setOpenProfile(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    setOpenSearch(false);
    setOpenNotif(false);
    setOpenProfile(false);
  }, [pathname]);

  const ql = q.trim().toLowerCase();
  const appHits = ql ? APPS.filter((a) => a.name.toLowerCase().includes(ql)).slice(0, 4) : [];
  const listingHits = ql ? LISTINGS.filter((l) => l.title.toLowerCase().includes(ql) || l.appName.toLowerCase().includes(ql)).slice(0, 5) : [];
  const unread = state.notifications.filter((n) => !n.read).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setOpenSearch(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-line">
      <div className="container-page flex items-center gap-2 h-[58px] md:h-[70px] md:gap-5">
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Playerok — на главную">
          <span className="text-[21px] font-extrabold tracking-[-1px] text-brand-600 sm:text-[26px] sm:tracking-[-1.2px]">Playerok</span>
          <span className="hidden h-7 w-7 items-center justify-center rounded-full gradient-hero text-[13px] font-extrabold text-white glow sm:inline-flex">
            ₽
          </span>
        </Link>

        <div ref={boxRef} className="relative flex-1 max-w-[720px]">
          <form onSubmit={submit}>
            <div className="flex h-10 items-center gap-2 rounded-full border border-transparent bg-soft px-3.5 transition focus-within:border-brand-200 focus-within:bg-white md:h-11 md:px-4">
              <Icon name="search" size={18} className="text-ink-3" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setOpenSearch(true);
                }}
                onFocus={() => setOpenSearch(true)}
                placeholder="Поиск игр и приложений"
                className="flex-1 bg-transparent outline-none text-[15px] min-w-0"
                aria-label="Поиск"
              />
              {q && (
                <button type="button" onClick={() => setQ("")} className="text-ink-3 hover:text-ink" aria-label="Очистить">
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>
          </form>

          {openSearch && (
            <div className="absolute left-0 right-0 top-[52px] bg-white rounded-2xl border border-line shadow-2xl overflow-hidden z-50 fade-up">
              {appHits.length > 0 && (
                <div className="p-2 border-b border-line">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">Игры и приложения</div>
                  {appHits.map((a) => (
                    <Link key={a.slug} href={appHref(a)} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-soft">
                      <Logo slug={a.slug} glyph={a.glyph} colors={a.colors} size={34} />
                      <span className="text-[14px] font-medium">{a.name}</span>
                    </Link>
                  ))}
                </div>
              )}
              {listingHits.length > 0 && (
                <div className="p-2">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">
                    {`Товары · ${formatNumber(listingHits.length)} совпадений`}
                  </div>
                  {listingHits.map((l) => (
                    <Link key={l.slug} href={listingHref(l)} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-soft">
                      <Logo slug={l.appSlug} glyph={l.appName[0]} colors={["#1a4ff0", "#5b8dff"]} size={34} />
                      <span className="text-[13px] font-medium line-clamp-1 flex-1">{l.title}</span>
                      <span className="text-[13px] font-bold shrink-0">{formatPrice(l.price)}</span>
                    </Link>
                  ))}
                </div>
              )}
              {!appHits.length && !listingHits.length && (
                <div className="p-6 text-center text-ink-3 text-sm">Ничего не найдено. Попробуйте «Roblox» или «В-баксы».</div>
              )}
              {!ql && (
                <div className="p-2">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">Популярные запросы</div>
                  <div className="flex flex-wrap gap-1.5 px-2 pb-2">
                    {["Robux", "В-баксы", "ChatGPT Plus", "Steam", "Genshin Impact", "Brawl Pass", "CS2 скины"].map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setQ(t);
                          router.push(`/search?q=${encodeURIComponent(t)}`);
                          setOpenSearch(false);
                        }}
                        className="rounded-full bg-soft px-2.5 py-1 text-[12px] font-medium hover:bg-brand-50 hover:text-brand-600"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-3">Категории</div>
                  <div className="grid grid-cols-2 gap-0.5 px-1 pb-2">
                    {CATEGORIES.slice(0, 8).map((c) => (
                      <Link key={c.slug} href={`/catalog?category=${c.slug}`} onClick={() => setOpenSearch(false)} className="rounded-xl px-2.5 py-2 text-[12.5px] font-medium hover:bg-soft">
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {ql && (
                <button
                  onClick={submit}
                  className="w-full border-t border-line px-4 py-3 text-left text-[13px] font-semibold text-brand-600 hover:bg-soft"
                >
                  {`Показать все результаты по запросу «${q}»`}
                </button>
              )}
            </div>
          )}
        </div>

        <nav className="hidden lg:flex items-center gap-4 shrink-0">
          <Link href="/seller" className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl hover:bg-soft text-ink-2 hover:text-ink">
            <Icon name="tag" size={19} />
            <span className="text-[11px] font-medium">Продать</span>
          </Link>
          <Link href="/chats" className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl hover:bg-soft text-ink-2 hover:text-ink relative">
            <Icon name="chat" size={19} />
            <span className="text-[11px] font-medium">Чаты</span>
            {state.orders.some((o) => o.status !== "completed") && (
              <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-brand-500" />
            )}
          </Link>
          <ThemeToggle className="hidden md:flex" />
          <div ref={notifRef} className="relative">
            <button
              onClick={() => {
                setOpenNotif((v) => !v);
              }}
              className="relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl hover:bg-soft text-ink-2 hover:text-ink"
              aria-label="Уведомления"
              aria-expanded={openNotif}
            >
              <Icon name="bell" size={19} />
              <span className="text-[11px] font-medium">События</span>
              {unread > 0 && (
                <span className="absolute top-0 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-bad text-white text-[10px] font-bold flex items-center justify-center">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>
            {openNotif && (
              <div className="absolute right-0 top-[46px] w-[340px] bg-white rounded-2xl border border-line shadow-2xl overflow-hidden fade-up">
                <div className="px-4 py-3 border-b border-line flex items-center justify-between">
                  <span className="font-bold text-[14px]">Уведомления</span>
                  <button onClick={() => markNotificationsRead()} className="text-[12px] font-semibold text-brand-600 hover:underline">
                    Прочитать все
                  </button>
                </div>
                <div className="max-h-[320px] overflow-auto">
                  {state.notifications.length === 0 && (
                    <div className="p-6 text-center text-ink-3 text-[13px]">
                      Пока пусто. Оформите заказ или участвуйте в розыгрыше — здесь появятся события.
                    </div>
                  )}
                  {state.notifications.map((n) => (
                    <div key={n.id} className="group relative border-b border-line last:border-0">
                      <Link
                        href={n.href ?? "/orders"}
                        onClick={() => { setOpenNotif(false); clearNotification(n.id); }}
                        className={`block px-4 py-3 pr-9 hover:bg-soft ${n.read ? "" : "bg-brand-50/40"}`}
                      >
                        <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                          {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                          {n.title}
                        </div>
                        <div className="text-[12px] text-ink-2 mt-0.5">{n.text}</div>
                        <div className="text-[10.5px] text-ink-3 mt-1">
                          {new Date(n.at).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </Link>
                      <button
                        onClick={() => clearNotification(n.id)}
                        className="absolute right-2 top-2 rounded-md p-1 text-ink-3 opacity-0 transition hover:bg-white hover:text-bad group-hover:opacity-100"
                        aria-label="Удалить уведомление"
                      >
                        <Icon name="close" size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Link href="/cart" className="relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl hover:bg-soft text-ink-2 hover:text-ink">
            <Icon name="cards" size={19} />
            <span className="text-[11px] font-medium">Корзина</span>
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
          <div ref={profRef} className="relative">
            <button
              onClick={() => setOpenProfile((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-line pl-1 pr-3 py-1 hover:bg-soft"
            >
              <span className="w-8 h-8 rounded-full gradient-hero text-white flex items-center justify-center text-[13px] font-bold">
                {state.user ? state.user.name.slice(0, 1).toUpperCase() : <Icon name="user" size={16} />}
              </span>
              <span className="text-[12px] font-semibold max-w-[86px] truncate hidden xl:inline">
                {state.user ? state.user.name : "Профиль"}
              </span>
              <Icon name="chevron-down" size={14} className="text-ink-3" />
            </button>
            {openProfile && (
              <div className="absolute right-0 top-[46px] w-[240px] bg-white rounded-2xl border border-line shadow-2xl overflow-hidden fade-up">
                {state.user ? (
                  <div className="px-4 py-3 border-b border-line">
                    <div className="font-bold text-[14px]">{state.user.name}</div>
                    <div className="text-[12px] text-ink-2">{state.user.email}</div>
                    <div className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-brand-600">
                      <Icon name="token" size={13} /> {state.user.tokens.toLocaleString("ru-RU")} токенов
                    </div>
                  </div>
                ) : (
                  <div className="p-4 border-b border-line">
                    <Link href="/auth" className="btn btn-primary w-full h-10 text-[13px]">
                      Войти или создать аккаунт
                    </Link>
                  </div>
                )}
                {[
                  { href: "/profile", label: "Мой профиль", icon: "user" as const },
                  { href: "/orders", label: "Мои заказы", icon: "history" as const },
                  { href: "/favorites", label: "Избранное", icon: "heart" as const },
                  { href: "/compare", label: `Сравнение${state.compare.length ? ` (${state.compare.length})` : ""}`, icon: "grid" as const },
                  { href: "/chats", label: "Чаты", icon: "chat" as const },
                  { href: "/wallet", label: "Кошелёк и токены", icon: "wallet" as const },
                  { href: "/seller", label: "Стать продавцом", icon: "tag" as const },
                  { href: "/giveaways", label: "Розыгрыши", icon: "gift" as const },
                ].map((i) => (
                  <Link key={i.href} href={i.href} className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium hover:bg-soft">
                    <Icon name={i.icon} size={16} className="text-ink-2" />
                    {i.label}
                  </Link>
                ))}
                {state.user && <LogoutButton />}
              </div>
            )}
          </div>
        </nav>

        <div className="lg:hidden flex items-center gap-0.5">
          <Link href="/favorites" className="relative p-2" aria-label="Избранное">
            <Icon name="heart" size={22} />
            {state.favorites.length > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-bad text-white text-[9.5px] font-bold flex items-center justify-center">
                {state.favorites.length > 9 ? "9+" : state.favorites.length}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <Link href="/cart" className="relative p-2" aria-label="Корзина">
            <Icon name="cards" size={22} />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-brand-500 text-white text-[9.5px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

function LogoutButton() {
  const { logout } = useStore();
  const router = useRouter();
  return (
    <button
      onClick={() => {
        logout();
        router.push("/");
      }}
      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-bad hover:bg-soft border-t border-line"
    >
      <Icon name="logout" size={16} />
      Выйти
    </button>
  );
}
