import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Оформление заказа — Playerok",
  description: "Оплатите заказ безопасно: карты, СБП, бонусные токены и промокоды.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
