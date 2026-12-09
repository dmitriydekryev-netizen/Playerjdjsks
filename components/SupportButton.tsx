"use client";

import Link from "next/link";
import { Icon } from "@/lib/icons";

export function SupportButton() {
  return (
    <Link
      href="/chats"
      className="hidden md:flex fixed z-[65] bottom-5 right-5 items-center gap-2 h-11 pl-3 pr-4 rounded-full bg-ink text-white shadow-xl hover:bg-black transition"
      aria-label="Написать в поддержку"
    >
      <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
        <Icon name="chat" size={15} />
      </span>
      <span className="text-[12.5px] font-semibold">Написать в поддержку</span>
    </Link>
  );
}
