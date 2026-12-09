import Link from "next/link";
import { Icon } from "@/lib/icons";
import { ReviewsClient } from "./ReviewsClient";

export const metadata = { title: "Отзывы покупателей" };

export default function ReviewsPage() {
  return (
    <div className="container-page pt-5 max-w-[900px]">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Отзывы покупателей</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">Реальные отзывы о сделках на Playerok. Каждая покупка защищена гарантией.</p>
      <ReviewsClient />
      <div className="card p-5 mt-4 flex items-center gap-3">
        <Icon name="shield" size={26} className="text-good shrink-0" />
        <div>
          <div className="font-bold text-[14px]">Все отзывы оставлены после реальных сделок</div>
          <p className="text-[12px] text-ink-2 mt-0.5">
            Оставить отзыв можно только после подтверждения получения товара в <Link href="/orders" className="text-brand-600 font-semibold">заказе</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
