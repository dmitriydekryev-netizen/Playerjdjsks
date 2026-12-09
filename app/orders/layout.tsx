import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Мои покупки",
  description: "История заказов, подтверждение получения, споры и отзывы.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
