import Link from "next/link";
import { SELLERS, formatNumber, plural } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";

export const metadata = { title: "Проверенные продавцы" };

export default function SellersPage() {
  const sorted = [...SELLERS].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  return (
    <div className="container-page pt-5">
      <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Проверенные продавцы</h1>
      <p className="text-[13px] text-ink-2 mt-0.5">Продавцы с высоким рейтингом, автовыдачей и сотнями положительных отзывов</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {sorted.map((s, i) => (
          <Link key={s.slug} href={`/profile/${s.slug}/products`} className="card p-4 hover-lift">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-[18px]" style={{ background: `linear-gradient(145deg, ${s.color[0]}, ${s.color[1]})` }}>{s.glyph}</span>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-[14px] flex items-center gap-1 truncate">{s.name} {s.verified && <Icon name="verified" size={14} className="text-brand-500 shrink-0" />}</div>
                <div className="flex items-center gap-1.5 mt-0.5"><Stars value={s.rating} size={11} /><span className="text-[11px] text-ink-3">{formatNumber(s.reviews)}</span></div>
              </div>
              <span className="text-[11px] font-extrabold text-ink-3">#{i + 1}</span>
            </div>
            <p className="mt-2.5 text-[12px] text-ink-2 line-clamp-2 leading-snug">{s.description}</p>
            <div className="mt-2 flex items-center gap-2 text-[11px]">
              {s.auto && <span className="bg-[#E8F7EE] text-good font-bold px-2 py-0.5 rounded-md">Автовыдача</span>}
              <span className="text-ink-3">{`${formatNumber(s.sales)} ${plural(s.sales, ["продажа", "продажи", "продаж"])}`}</span>
              {s.online && <span className="ml-auto text-good inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-good" /> онлайн</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
