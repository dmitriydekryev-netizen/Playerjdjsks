import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Playerok — маркетплейс игровых товаров и услуг",
    short_name: "Playerok",
    description:
      "Безопасная площадка игровых товаров и услуг: валюта, донат, аккаунты, подписки. Гарантия сделки и автовыдача 24/7.",
    id: "/",
    start_url: "/",
    scope: "/",
    lang: "ru",
    dir: "ltr",
    display: "standalone",
    display_override: ["standalone", "minimal-ui", "browser"],
    orientation: "portrait-primary",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["shopping", "games", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Каталог", url: "/catalog", description: "Все товары маркетплейса" },
      { name: "Мои заказы", url: "/orders", description: "Статусы покупок и чаты заказов" },
      { name: "Кошелёк", url: "/wallet", description: "Баланс, токены и история операций" },
      { name: "Розыгрыши", url: "/giveaways", description: "Билеты за токены" },
    ],
  };
}
