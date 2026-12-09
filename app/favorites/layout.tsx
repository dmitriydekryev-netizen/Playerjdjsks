import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Избранное",
  description: "Товары, которые вы сохранили на Playerok.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
