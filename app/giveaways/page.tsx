"use client";

import { useState } from "react";
import { Icon, Stars } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { formatNumber, LISTINGS, formatPrice } from "@/lib/catalog";
import Link from "next/link";

const PRIZES = [
  { title: "Clash Royale Diamond Pass ×5", tickets: 1, end: "закончится через 2 дня", color: ["#7c3aed", "#c084fc"], glyph: "👑", value: 10995 },
  { title: "Brawl Pass сезонный ×10", tickets: 1, end: "через 5 дней", color: ["#f59e0b", "#fb923c"], glyph: "⭐", value: 6490 },
  { title: "10 000 Robux на ваш аккаунт", tickets: 3, end: "через 12 часов", color: ["#0ea5e9", "#38bdf8"], glyph: "◧", value: 12990 },
  { title: "ChatGPT Plus на 1 месяц ×3", tickets: 2, end: "через неделю", color: ["#0f766e", "#2dd4bf"], glyph: "◎", value: 6897 },
  { title: "Telegram Premium на 6 месяцев", tickets: 2, end: "через 3 дня", color: ["#1a4ff0", "#60a5fa"], glyph: "➤", value: 2994 },
  { title: "5 000 В-баксов Fortnite", tickets: 2, end: "через 4 дня", color: ["#5b21d6", "#8b5cf6"], glyph: "F", value: 4990 },
];

export default function GiveawaysPage() {
  const { state, pushToast, addTokens } = useStore();
  const [entries, setEntries] = useState<Record<number, number>>({});
  const tokens = state.user?.tokens ?? 0;

  const enter = (i: number) => {
    const cost = PRIZES[i].tickets * 100;
    if (tokens < cost) {
      pushToast("Недостаточно токенов. Купите что-нибудь в каталоге!", "err");
      return;
    }
    addTokens(-cost);
    setEntries((e) => ({ ...e, [i]: (e[i] ?? 0) + 1 }));
    pushToast("Вы участвуете в розыгрыше. Удачи!");
  };

  return (
    <div className="container-page pt-5">
      <div className="rounded-[22px] overflow-hidden relative h-[200px] sm:h-[260px]">
        <img src="/img/promo-giveaway.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(30,20,80,.85), rgba(40,25,110,.45) 55%, transparent)" }} />
        <div className="relative h-full p-6 sm:p-10 flex flex-col justify-center max-w-[560px] text-white">
          <span className="text-[11px] font-bold uppercase tracking-[.2em] text-white/70">Розыгрыши Playerok</span>
          <h1 className="mt-1.5 text-[26px] sm:text-[36px] font-black leading-tight">Выигрывай призы за токены</h1>
          <p className="mt-1.5 text-[13px] text-white/85">Покупай на Playerok → получай токены → участвуй в розыгрышах.</p>
          <div className="mt-3 inline-flex items-center gap-2 bg-white/15 backdrop-blur rounded-xl px-3 py-2 w-fit text-[13px] font-bold">
            <span className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center"><Icon name="token" size={12} /></span>
            У вас {formatNumber(tokens)} токенов
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {PRIZES.map((p, i) => {
          const joined = (entries[i] ?? 0) > 0;
          return (
            <div key={p.title} className="card overflow-hidden">
              <div className="h-[120px] relative flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${p.color[0]}, ${p.color[1]})` }}>
                <span className="text-[44px]">{p.glyph}</span>
                <span className="absolute top-2 left-2 bg-white/90 text-ink text-[10.5px] font-bold px-2 py-0.5 rounded-md">{p.end}</span>
                <span className="absolute bottom-2 right-2 bg-black/25 backdrop-blur text-white text-[10.5px] font-bold px-2 py-0.5 rounded-md">≈ {formatPrice(p.value)}</span>
              </div>
              <div className="p-3.5">
                <div className="text-[13.5px] font-bold leading-snug line-clamp-2">{p.title}</div>
                <div className="mt-1 text-[11.5px] text-ink-2 inline-flex items-center gap-1">
                  <Icon name="token" size={12} className="text-brand-600" /> {p.tickets * 100} токенов за билет
                </div>
                <button onClick={() => enter(i)} className={`btn w-full h-10 mt-2.5 text-[12.5px] ${joined ? "btn-light-blue" : "btn-primary"}`}>
                  {joined ? `Вы участвуете · билетов ${entries[i]}` : "Участвовать"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-6 grid lg:grid-cols-[1.5fr_1fr] gap-3">
        <div className="card p-5">
          <h2 className="font-extrabold text-[17px]">Как получить токены</h2>
          <div className="mt-3 grid sm:grid-cols-3 gap-3">
            {[
              { n: "1", t: "Покупайте", d: "4% от суммы заказа возвращаются токенами" },
              { n: "2", t: "Получайте", d: "Ежедневный бонус и бонусы за отзывы" },
              { n: "3", t: "Выигрывайте", d: "Обменивайте токены на билеты розыгрыша" },
            ].map((s) => (
              <div key={s.n}>
                <span className="w-7 h-7 rounded-full bg-brand-50 text-brand-600 text-[12px] font-extrabold flex items-center justify-center">{s.n}</span>
                <div className="text-[13px] font-bold mt-1.5">{s.t}</div>
                <p className="text-[11.5px] text-ink-2 mt-0.5 leading-snug">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-extrabold text-[15px] mb-2">Победители</h2>
          <div className="space-y-2">
            {["Smesharik", "vanya_kms", "AlexPro", "n1ghtwolf"].map((n, i) => (
              <div key={n} className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-soft flex items-center justify-center text-[11px] font-bold">{n.slice(0, 1)}</span>
                <span className="text-[12.5px] font-semibold flex-1">{n}</span>
                <span className="text-[11px] text-ink-3">{PRIZES[i].title.split(" ").slice(0, 2).join(" ")}</span>
                <Icon name="trophy" size={14} className="text-[#FFB020]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-extrabold text-[17px]">Призы можно купить сразу</h2>
          <Link href="/catalog" className="text-[12.5px] font-semibold text-brand-600">В каталог</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {LISTINGS.filter((l) => l.discount > 30).slice(0, 4).map((l) => (
            <Link key={l.slug} href={`/products/${l.slug}`} className="card p-3 hover-lift">
              <div className="text-[12.5px] font-semibold line-clamp-2 h-[34px]">{l.title}</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-extrabold text-[15px]">{formatPrice(l.price)}</span>
                <span className="text-[11px] text-bad font-bold">-{l.discount}%</span>
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-ink-3"><Stars value={l.rating} size={10} /> {formatNumber(l.reviews)}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
