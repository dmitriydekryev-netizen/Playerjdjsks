import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Вход и регистрация — Playerok",
  description: "Создайте аккаунт Playerok и покупайте с защитой сделки.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
