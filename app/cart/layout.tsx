import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Корзина",
  description: "Ваша корзина на Playerok: проверьте товары и оформите заказ с защитой сделки.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
