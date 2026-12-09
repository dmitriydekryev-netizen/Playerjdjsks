import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Кошелёк — Playerok",
  description: "Баланс, токены и история операций.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
