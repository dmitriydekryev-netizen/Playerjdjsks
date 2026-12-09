import { redirect } from "next/navigation";
import { APP_BY_SLUG } from "@/lib/catalog";

export default async function AppIndex({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = APP_BY_SLUG[slug];
  if (!app) redirect("/catalog");
  redirect(`/app/${app.slug}/${app.categories[0]}`);
}
