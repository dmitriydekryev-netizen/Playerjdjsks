import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Кошелёк",
  description: "Баланс, токены и история операций.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
