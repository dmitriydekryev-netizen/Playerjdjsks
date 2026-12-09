import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Playerok — маркетплейс игровых товаров",
    short_name: "Playerok",
    description: "Безопасная площадка игровых товаров и услуг",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1a4ff0",
  };
}
