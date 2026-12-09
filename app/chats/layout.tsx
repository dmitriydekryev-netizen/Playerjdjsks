import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Чаты — Playerok",
  description: "Переписка с продавцами и поддержкой Playerok.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
