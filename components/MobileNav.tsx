"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, IconName } from "@/lib/icons";
import { useStore } from "@/lib/store";

type Item = { href: string; label: string; icon: IconName };

const left: Item[] = [
  { href: "/search", label: "Поиск", icon: "search" },
  { href: "/giveaways", label: "Призы", icon: "gift" },
];
const right: Item[] = [
  { href: "/chats", label: "Чаты", icon: "chat" },
  { href: "/profile", label: "Профиль", icon: "user" },
];

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { state } = useStore();
  const activeOrders = state.orders.filter((o) => o.status !== "completed" && o.status !== "cancelled").length;
  const unread = state.notifications.filter((n) => !n.read).length;

  const item = (i: Item) => {
    const active = pathname === i.href || (i.href !== "/" && pathname.startsWith(i.href));
    const badge = i.href === "/chats" ? activeOrders : i.href === "/profile" ? unread : 0;
    return (
      <Link
        key={i.href}
        href={i.href}
        aria-current={active ? "page" : undefined}
        className={`relative flex flex-col items-center justify-center gap-1 h-[56px] transition-colors ${
          active ? "text-brand-600" : "text-ink-2"
        }`}
      >
        <span className="relative">
          <Icon name={i.icon} size={22} />
          {badge > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-[3px] rounded-full bg-brand-500 text-white text-[9.5px] font-bold flex items-center justify-center ring-2 ring-white">
              {badge > 9 ? "9+" : badge}
            </span>
          )}
        </span>
        <span className="text-[10.5px] font-semibold leading-none">{i.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Мобильная навигация"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/97 backdrop-blur-md border-t border-line pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center px-1">
        {left.map(item)}
        <Link
          href="/seller"
          className="flex flex-col items-center justify-center gap-0.5 -mt-5"
          aria-label="Продать товар"
        >
          <span className="w-[50px] h-[50px] rounded-full bg-brand-500 text-white flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(47,107,255,.85)] ring-4 ring-white active:scale-95 transition">
            <Icon name="plus" size={24} />
          </span>
          <span className="text-[10.5px] font-semibold text-ink-2 leading-none">Продать</span>
        </Link>
        {right.map(item)}
      </div>
    </nav>
  );
}
