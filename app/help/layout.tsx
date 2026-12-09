import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Помощь — Playerok",
  description: "Ответы на частые вопросы о покупках, оплате и возвратах.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
