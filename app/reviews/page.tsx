import Link from "next/link";
import { SELLERS, formatNumber, reviewsFor } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";

export const metadata = { title: "Отзывы покупателей" };

export default function ReviewsPage() {
  const all = SELLERS.flatMap((s) => reviewsFor(s.slug, 3)).slice(0, 30);
  return (
    <div className="container-page pt-5 max-w-[900px]">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Отзывы покупателей</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">Реальные отзывы о сделках на Playerok. Каждая покупка защищена гарантией.</p>
      <div className="grid sm:grid-cols-3 gap-3 mt-4">
        {[
          { l: "Средний рейтинг", v: "4.9", s: "из 5" },
          { l: "Отзывов", v: formatNumber(SELLERS.reduce((a, b) => a + b.reviews, 0)), s: "за всё время" },
          { l: "Сделок", v: formatNumber(SELLERS.reduce((a, b) => a + b.sales, 0)), s: "проведено" },
        ].map((x) => (
          <div key={x.l} className="card p-4">
            <div className="text-[11px] uppercase font-bold text-ink-3">{x.l}</div>
            <div className="text-[24px] font-extrabold">{x.v} <span className="text-[12px] font-semibold text-ink-3">{x.s}</span></div>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {all.map((r) => (
          <div key={r.id} className="card p-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-[12px]">{r.author.slice(0, 1)}</span>
              <div className="flex-1">
                <div className="text-[13px] font-bold">{r.author}</div>
                <div className="text-[11px] text-ink-3">{r.date} · продавец <Link href={`/profile/${r.sellerSlug}/products`} className="text-brand-600">{r.sellerSlug}</Link></div>
              </div>
              <Stars value={r.rating} size={12} />
            </div>
            <p className="mt-2 text-[13px] text-ink-2">{r.text}</p>
          </div>
        ))}
      </div>
      <div className="card p-5 mt-4 flex items-center gap-3">
        <Icon name="shield" size={26} className="text-good shrink-0" />
        <div>
          <div className="font-bold text-[14px]">Все отзывы оставлены после реальных сделок</div>
          <p className="text-[12px] text-ink-2 mt-0.5">Оставить отзыв можно только после подтверждения получения товара в заказе.</p>
        </div>
      </div>
    </div>
  );
}
