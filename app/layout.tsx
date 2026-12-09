import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { SessionProvider } from "@/lib/session";
import { ThemeProvider, themeInitScript } from "@/lib/theme";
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://playerok-clone-two.vercel.app"),
  applicationName: "Playerok",
  appleWebApp: { capable: true, title: "Playerok", statusBarStyle: "default" },
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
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
    <html lang="ru" suppressHydrationWarning>
      <head>
        {/* тема применяется до первой отрисовки — без вспышки светлого экрана */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[13px] focus:font-bold focus:shadow-lg"
        >
          Перейти к содержимому
        </a>
        <ThemeProvider>
          <SessionProvider>
            <StoreProvider>
          <Header />
          <main id="main" className="min-h-[60vh] pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0">
            {children}
          </main>
          <Footer />
          <MobileNav />
          <Toasts />
          <CookieBanner />
          <SupportButton />
            </StoreProvider>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
