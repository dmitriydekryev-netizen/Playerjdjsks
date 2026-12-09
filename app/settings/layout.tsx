import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Настройки — Playerok",
  description: "Профиль, уведомления и безопасность аккаунта.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
