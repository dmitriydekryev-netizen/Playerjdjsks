"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/lib/icons";

const FAQ = [
  ["Как купить товар?", "Выберите товар в каталоге, нажмите «Купить сейчас» и оплатите. Продавец выдаст товар в чате заказа, после проверки подтвердите получение.", "Покупки"],
  ["Что делать, если продавец не отвечает?", "Напишите в чат заказа. Если ответа нет более 2 часов — откройте спор в заказе, поддержка вмешается и вернёт деньги.", "Заказы"],
  ["Как отменить заказ?", "Пока заказ не выдан, кнопка «Отменить заказ» доступна в разделе «Мои заказы». Средства вернутся на баланс.", "Заказы"],
  ["Как вывести деньги продавцу?", "Выплаты приходят на карту или баланс сразу после подтверждения заказа покупателем. Минимальная сумма — 100 ₽.", "Продавцам"],
  ["Безопасно ли передавать данные аккаунта?", "Пароль от почты и Telegram не нужен никогда. Для доната достаточно логина или одноразовой ссылки.", "Безопасность"],
  ["Как получить токены и участвовать в розыгрышах?", "4% от суммы заказа возвращается токенами. Токены обмениваются на билеты розыгрышей в разделе «Призы».", "Бонусы"],
  ["Есть ли гарантия на товар?", "Да, сделка защищена гарантом. Если товар не соответствует описанию — вернём деньги в течение 24 часов.", "Безопасность"],
  ["Можно ли платить с зарубежной карты?", "Да, поддерживаются карты Казахстана, Беларуси, Турции и других стран, а также криптовалюта.", "Оплата"],
];

export default function HelpPage() {
  const [q, setQ] = useState("");
  const filtered = FAQ.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="container-page pt-6 max-w-[900px]">
      <h1 className="font-extrabold text-[28px] tracking-[-.02em]">Помощь</h1>
      <p className="text-[14px] text-ink-2 mt-1">Найдите ответ или напишите в поддержку — мы на связи 24/7.</p>
      <div className="mt-4 flex items-center gap-2 h-12 rounded-xl bg-soft px-4 border border-line focus-within:border-brand-300">
        <Icon name="search" size={18} className="text-ink-3" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по вопросам…" className="flex-1 bg-transparent outline-none text-[14px]" />
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mt-4">
        {[
          { i: "chat", t: "Чат поддержки", d: "Ответ в течение 5 минут", href: "/chats" },
          { i: "shield", t: "Гарантии", d: "Как защищены сделки", href: "/safety" },
          { i: "wallet", t: "Оплата", d: "Способы и комиссии", href: "/payments" },
        ].map((c) => (
          <Link key={c.t} href={c.href} className="card p-4 hover-lift flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name={c.i as never} size={18} /></span>
            <div>
              <div className="text-[13.5px] font-bold">{c.t}</div>
              <div className="text-[11.5px] text-ink-2">{c.d}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="card p-5 mt-4">
        <h2 className="font-extrabold text-[17px]">Частые вопросы</h2>
        <div className="mt-3 space-y-2">
          {filtered.map(([qq, a, cat]) => (
            <details key={qq} className="rounded-xl border border-line p-3 group">
              <summary className="text-[13.5px] font-bold cursor-pointer list-none flex items-center justify-between gap-2">
                <span>{qq}</span>
                <span className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-bold bg-soft text-ink-3 px-1.5 py-0.5 rounded">{cat}</span>
                  <Icon name="chevron-down" size={15} className="text-ink-3 group-open:rotate-180 transition" />
                </span>
              </summary>
              <p className="text-[13px] text-ink-2 mt-2 leading-relaxed">{a}</p>
            </details>
          ))}
          {filtered.length === 0 && <div className="py-6 text-center text-[13px] text-ink-3">Ничего не найдено. Напишите в поддержку — поможем вручную.</div>}
        </div>
      </div>

      <div className="card p-5 mt-4 flex items-center gap-3">
        <Icon name="chat" size={24} className="text-brand-600" />
        <div className="flex-1">
          <div className="font-bold text-[14px]">Не нашли ответ?</div>
          <p className="text-[12px] text-ink-2">Поддержка отвечает круглосуточно в чате.</p>
        </div>
        <Link href="/chats" className="btn btn-primary h-10 px-4 text-[13px]">Написать в поддержку</Link>
      </div>
    </div>
  );
}
