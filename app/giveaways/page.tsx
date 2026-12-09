"use client";

import { useState } from "react";
import { Icon, Stars } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { formatNumber, LISTINGS, formatPrice } from "@/lib/catalog";
import { BrandMark } from "@/lib/icons";
import Link from "next/link";

const PRIZES = [
  { id: "cr-pass", title: "Clash Royale Diamond Pass ×5", app: "clash-royale", tickets: 1, end: "закончится через 2 дня", color: ["#7c3aed", "#c084fc"] as [string, string], value: 10995, players: 2841 },
  { id: "brawl-pass", title: "Brawl Pass сезонный ×10", app: "brawl-stars", tickets: 1, end: "через 5 дней", color: ["#f59e0b", "#fb923c"] as [string, string], value: 6490, players: 4127 },
  { id: "robux-10k", title: "10 000 Robux на ваш аккаунт", app: "roblox", tickets: 3, end: "через 12 часов", color: ["#0ea5e9", "#38bdf8"] as [string, string], value: 12990, players: 7634 },
  { id: "chatgpt-plus", title: "ChatGPT Plus на 1 месяц ×3", app: "chatgpt", tickets: 2, end: "через неделю", color: ["#0f766e", "#2dd4bf"] as [string, string], value: 6897, players: 1893 },
  { id: "tg-premium", title: "Telegram Premium на 6 месяцев", app: "telegram", tickets: 2, end: "через 3 дня", color: ["#1a4ff0", "#60a5fa"] as [string, string], value: 2994, players: 3315 },
  { id: "fortnite-vb", title: "5 000 В-баксов Fortnite", app: "fortnite", tickets: 2, end: "через 4 дня", color: ["#5b21d6", "#8b5cf6"] as [string, string], value: 4990, players: 5072 },
];

export default function GiveawaysPage() {
  const { state, pushToast, buyTicket, claimDaily } = useStore();
  const tokens = state.user?.tokens ?? 0;
  const entries = Object.fromEntries(state.giveaways.map((g) => [g.giveawayId, g.tickets])) as Record<string, number>;
  const totalTickets = state.giveaways.reduce((a, g) => a + g.tickets, 0);
  const spent = state.giveaways.reduce((a, g) => a + g.tickets * (PRIZES.find((p) => p.id === g.giveawayId)?.tickets ?? 1) * 100, 0);

  const enter = (i: number) => {
    const p = PRIZES[i];
    buyTicket(p.id, p.title, p.tickets * 100);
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
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-[13px] font-bold">
              <span className="w-5 h-5 rounded-full bg-white/25 flex items-center justify-center"><Icon name="token" size={12} /></span>
              У вас {formatNumber(tokens)} токенов
            </span>
            <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur rounded-xl px-3 py-2 text-[13px] font-bold">
              <Icon name="trophy" size={13} /> Билетов: {totalTickets}
            </span>
            <button onClick={() => claimDaily()} className="inline-flex items-center gap-2 bg-white text-ink rounded-xl px-3 py-2 text-[13px] font-bold hover:bg-white/90">
              +100 токенов сегодня
            </button>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
        {PRIZES.map((p, i) => {
          const joined = (entries[p.id] ?? 0) > 0;
          return (
            <div key={p.title} className="card overflow-hidden">
              <div className="h-[120px] relative flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${p.color[0]}, ${p.color[1]})` }}>
                <BrandMark slug={p.app} size={54} />
                <span className="absolute top-2 left-2 bg-white/90 text-ink text-[10.5px] font-bold px-2 py-0.5 rounded-md">{p.end}</span>
                <span className="absolute bottom-2 right-2 bg-black/25 backdrop-blur text-white text-[10.5px] font-bold px-2 py-0.5 rounded-md">≈ {formatPrice(p.value)}</span>
              </div>
              <div className="p-3.5">
                <div className="text-[13.5px] font-bold leading-snug line-clamp-2">{p.title}</div>
                <div className="mt-1 flex items-center justify-between text-[11.5px] text-ink-2">
                  <span className="inline-flex items-center gap-1">
                    <Icon name="token" size={12} className="text-brand-600" /> {p.tickets * 100} токенов за билет
                  </span>
                  <span className="text-ink-3">{formatNumber(p.players)} участников</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-soft overflow-hidden">
                  <div className="h-full bg-brand-500" style={{ width: `${Math.min(100, ((entries[p.id] ?? 0) / Math.max(1, p.players / 100)) * 100)}%` }} />
                </div>
                <button onClick={() => enter(i)} className={`btn w-full h-10 mt-2.5 text-[12.5px] ${joined ? "btn-light-blue" : "btn-primary"}`}>
                  {joined ? `Вы участвуете · билетов ${entries[p.id]}` : "Участвовать"}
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
            {[
              { n: "Smesharik", p: "Diamond Pass" },
              { n: "vanya_kms", p: "Brawl Pass" },
              { n: "AlexPro", p: "10 000 Robux" },
              { n: "n1ghtwolf", p: "ChatGPT Plus" },
            ].map(({ n, p }, i) => (
              <div key={n} className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-soft flex items-center justify-center text-[11px] font-bold">{n.slice(0, 1)}</span>
                <span className="text-[12.5px] font-semibold flex-1">{n}</span>
                <span className="text-[11px] text-ink-3">{p}</span>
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
