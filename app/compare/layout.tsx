import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Сравнение товаров",
  description: "Сравните цены, продавцов и условия выдачи игровых товаров на Playerok.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
