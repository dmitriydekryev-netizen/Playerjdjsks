"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/lib/icons";
import { useStore } from "@/lib/store";

const items = [
  { href: "/", label: "Каталог", icon: "grid" as const },
  { href: "/search", label: "Поиск", icon: "search" as const },
  { href: "/giveaways", label: "Призы", icon: "gift" as const },
  { href: "/chats", label: "Чаты", icon: "chat" as const },
  { href: "/profile", label: "Профиль", icon: "user" as const },
];

export function MobileNav() {
  const pathname = usePathname();
  const { state } = useStore();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-line pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5">
        {items.map((i) => {
          const active = i.href === "/" ? pathname === "/" : pathname.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              className={`flex flex-col items-center gap-1 py-2.5 ${active ? "text-brand-600" : "text-ink-3"}`}
            >
              <span className="relative">
                <Icon name={i.icon} size={21} />
                {i.href === "/chats" && state.orders.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-bad" />
                )}
              </span>
              <span className="text-[10px] font-semibold">{i.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
