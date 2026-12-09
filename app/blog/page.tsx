import Link from "next/link";
import { Icon } from "@/lib/icons";
import { LISTINGS, formatPrice } from "@/lib/catalog";
import { POSTS } from "@/lib/blog";

export const metadata = { title: "Блог" };

export default function Page() {
  return (
    <div className="container-page pt-6">
      <h1 className="font-extrabold text-[30px] tracking-[-.02em]">Блог Playerok</h1>
      <p className="text-[14px] text-ink-2 mt-1">Гайды, новости площадки и разборы игровых товаров</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
        {POSTS.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="card overflow-hidden hover-lift block">
            <div className="h-[140px] flex items-center justify-center text-white font-black text-[24px]" style={{ background: `linear-gradient(135deg, ${p.color}, #0b1a4a)` }}>
              Playerok
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] font-bold bg-brand-50 text-brand-600 px-2 py-0.5 rounded-md">{p.tag}</span>
                <span className="text-[11px] text-ink-3">{p.read}</span>
              </div>
              <h2 className="font-bold text-[15px] mt-2 leading-snug">{p.title}</h2>
              <p className="text-[12.5px] text-ink-2 mt-1 line-clamp-2">{p.desc}</p>
              <span className="text-[12.5px] font-semibold text-brand-600 mt-2 inline-flex items-center gap-1">Читать <Icon name="chevron-right" size={13} /></span>
            </div>
          </Link>
        ))}
      </div>
      <div className="card p-5 mt-6">
        <h2 className="font-extrabold text-[17px]">Горячие предложения недели</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
          {LISTINGS.filter((l) => l.discount > 40).slice(0, 4).map((l) => (
            <Link key={l.slug} href={`/products/${l.slug}`} className="rounded-xl border border-line p-3 hover:bg-soft">
              <div className="text-[12.5px] font-semibold line-clamp-2 h-[34px]">{l.title}</div>
              <div className="mt-1 flex items-center gap-2"><span className="font-extrabold text-[15px]">{formatPrice(l.price)}</span><span className="text-[11px] font-bold text-bad">-{l.discount}%</span></div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
