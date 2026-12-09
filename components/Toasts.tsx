"use client";

import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="fixed z-[100] left-1/2 -translate-x-1/2 bottom-20 md:bottom-8 flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`fade-up flex items-center gap-2 rounded-2xl px-4 py-3 text-[13px] font-semibold shadow-2xl text-white ${
            t.tone === "err" ? "bg-bad" : t.tone === "info" ? "bg-ink" : "bg-[#0f9d58]"
          }`}
        >
          <Icon name={t.tone === "ok" ? "check" : "bolt"} size={16} />
          {t.text}
        </div>
      ))}
    </div>
  );
}
