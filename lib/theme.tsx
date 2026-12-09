"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Icon } from "@/lib/icons";

export type ThemeMode = "light" | "dark" | "system";

type ThemeCtx = {
  mode: ThemeMode;
  resolved: "light" | "dark";
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
};

const Ctx = createContext<ThemeCtx | null>(null);
const KEY = "playerok-theme";

/** Скрипт в <head>: применяет тему до первой отрисовки, чтобы не было вспышки. */
export const themeInitScript = `(function(){try{var m=localStorage.getItem("${KEY}")||"system";var d=m==="dark"||(m==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [resolved, setResolved] = useState<"light" | "dark">("light");

  const apply = useCallback((next: ThemeMode) => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const dark = next === "dark" || (next === "system" && prefersDark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    setResolved(dark ? "dark" : "light");
  }, []);

  useEffect(() => {
    const stored = (localStorage.getItem(KEY) as ThemeMode | null) ?? "system";
    setModeState(stored);
    apply(stored);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((localStorage.getItem(KEY) as ThemeMode | null) === "system" || !localStorage.getItem(KEY)) {
        apply("system");
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [apply]);

  const setMode = useCallback(
    (m: ThemeMode) => {
      localStorage.setItem(KEY, m);
      setModeState(m);
      apply(m);
    },
    [apply]
  );

  const toggle = useCallback(() => setMode(resolved === "dark" ? "light" : "dark"), [resolved, setMode]);

  const value = useMemo(() => ({ mode, resolved, setMode, toggle }), [mode, resolved, setMode, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useTheme должен использоваться внутри ThemeProvider");
  return ctx;
}

/** Компактная кнопка переключения темы для шапки. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex h-9 w-9 items-center justify-center rounded-full text-ink-2 transition hover:bg-soft ${className}`}
      aria-label={resolved === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
      title={resolved === "dark" ? "Светлая тема" : "Тёмная тема"}
    >
      <Icon name={resolved === "dark" ? "sun" : "moon"} size={18} />
    </button>
  );
}

/** Выбор режима темы в настройках: светлая / тёмная / как в системе. */
export function ThemePicker() {
  const { mode, setMode } = useTheme();
  const items: { id: ThemeMode; label: string; icon: "sun" | "moon" | "settings" }[] = [
    { id: "light", label: "Светлая", icon: "sun" },
    { id: "dark", label: "Тёмная", icon: "moon" },
    { id: "system", label: "Как в системе", icon: "settings" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((i) => (
        <button
          key={i.id}
          onClick={() => setMode(i.id)}
          className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-[12px] font-semibold transition ${
            mode === i.id ? "border-brand-500 bg-brand-50 text-brand-600" : "border-line text-ink-2 hover:bg-soft"
          }`}
        >
          <Icon name={i.icon} size={18} />
          {i.label}
        </button>
      ))}
    </div>
  );
}
