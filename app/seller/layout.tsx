import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Кабинет продавца — Playerok",
  description: "Управляйте товарами и продажами на Playerok.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
