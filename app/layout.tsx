import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileNav } from "@/components/MobileNav";
import { Toasts } from "@/components/Toasts";
import { CookieBanner } from "@/components/CookieBanner";
import { SupportButton } from "@/components/SupportButton";

export const metadata: Metadata = {
  title: {
    default: "Playerok — маркетплейс игровых товаров и услуг",
    template: "%s — Playerok",
  },
  description:
    "Безопасная площадка для покупки и продажи игровой валюты, аккаунтов, доната, скинов и подписок. Гарантия сделки, автовыдача 24/7, тысячи проверенных продавцов.",
  keywords: ["игровая валюта", "донат", "аккаунты", "скины", "подписки", "маркетплейс"],
  openGraph: {
    title: "Playerok — маркетплейс игровых товаров и услуг",
    description: "Гарантия сделки, автовыдача 24/7, тысячи проверенных продавцов.",
    type: "website",
    locale: "ru_RU",
    siteName: "Playerok",
    images: [{ url: "/img/hero-apps.jpg", width: 1200, height: 630, alt: "Playerok" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider>
          <Header />
          <main className="min-h-[60vh] pb-24 md:pb-0">{children}</main>
          <Footer />
          <MobileNav />
          <Toasts />
          <CookieBanner />
          <SupportButton />
        </StoreProvider>
      </body>
    </html>
  );
}
