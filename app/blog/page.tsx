import Link from "next/link";
import { Icon } from "@/lib/icons";
import { LISTINGS, formatPrice } from "@/lib/catalog";

export const metadata = { title: "Блог" };
const POSTS = [
  { t: "Как безопасно купить игровую валюту: 7 правил", d: "Разбираем, как не попасть на мошенников и что делать, если товар не пришёл.", tag: "Гайды", read: "6 мин" },
  { t: "Автовыдача: почему это удобнее ручной покупки", d: "Сравниваем скорость, риски и цены двух форматов выдачи товаров.", tag: "Площадка", read: "4 мин" },
  { t: "Robux в 2026: где дешевле и как не получить бан", d: "Легальные способы пополнения Roblox и подводные камни промокодов.", tag: "Roblox", read: "8 мин" },
  { t: "Токены Playerok: как копить и на что тратить", d: "Полный гайд по бонусной системе и розыгрышам призов.", tag: "Бонусы", read: "5 мин" },
  { t: "Как стать продавцом и выйти на первые 10 000 ₽", d: "Пошаговая инструкция: описание товара, автовыдача, репутация.", tag: "Продавцам", read: "9 мин" },
  { t: "Что такое гарант сделки и почему это выгодно", d: "Механика безопасных платежей и как работает возврат средств.", tag: "Площадка", read: "5 мин" },
];
export default function Page() {
  return (
    <div className="container-page pt-6">
      <h1 className="font-extrabold text-[30px] tracking-[-.02em]">Блог Playerok</h1>
      <p className="text-[14px] text-ink-2 mt-1">Гайды, новости площадки и разборы игровых товаров</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
        {POSTS.map((p, i) => (
          <article key={p.t} className="card overflow-hidden hover-lift">
            <div className="h-[140px] flex items-center justify-center text-white font-black text-[24px]" style={{ background: `linear-gradient(135deg, ${["#1a4ff0","#7c3aed","#ea580c","#0d9488","#be185d","#4338ca"][i % 6]}, #0b1a4a)` }}>
              Playerok
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] font-bold bg-brand-50 text-brand-600 px-2 py-0.5 rounded-md">{p.tag}</span>
                <span className="text-[11px] text-ink-3">{p.read}</span>
              </div>
              <h2 className="font-bold text-[15px] mt-2 leading-snug">{p.t}</h2>
              <p className="text-[12.5px] text-ink-2 mt-1 line-clamp-2">{p.d}</p>
              <button className="text-[12.5px] font-semibold text-brand-600 mt-2 inline-flex items-center gap-1">Читать <Icon name="chevron-right" size={13} /></button>
            </div>
          </article>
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
