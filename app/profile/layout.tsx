import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Мой профиль — Playerok",
  description: "Настройки профиля, баланс, покупки и продажи.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
