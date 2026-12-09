import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Реферальная программа — Playerok",
  description: "Приглашайте друзей и получайте 10% от их первой покупки.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
