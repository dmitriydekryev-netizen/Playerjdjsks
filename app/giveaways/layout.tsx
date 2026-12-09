import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Розыгрыши",
  description: "Бесплатные розыгрыши игровых товаров и токенов Playerok.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
