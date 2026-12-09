"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";

export function ContactForm() {
  const { sendSupport, pushToast } = useStore();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState("Заказ");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="card p-6 mt-4 text-center">
        <div className="w-12 h-12 rounded-full bg-[#E8F7EE] text-good mx-auto flex items-center justify-center"><Icon name="check" size={24} /></div>
        <div className="font-bold text-[15px] mt-2">Обращение отправлено</div>
        <p className="text-[12.5px] text-ink-2 mt-1">Мы создали диалог в чате поддержки — ответ придёт туда и на указанный контакт.</p>
        <div className="flex gap-2 justify-center mt-3">
          <Link href="/chats" className="btn btn-primary h-10 px-4 text-[13px]">Открыть чат поддержки</Link>
          <button onClick={() => { setSent(false); setText(""); setName(""); setContact(""); }} className="btn btn-ghost h-10 px-4 text-[13px]">Ещё одно обращение</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5 mt-4">
      <div className="font-bold text-[15px]">Написать в поддержку</div>
      <p className="text-[12.5px] text-ink-2 mt-0.5">Ответим в течение 5 минут в чате — это быстрее, чем e-mail.</p>
      <form
        className="mt-3 grid sm:grid-cols-2 gap-2.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim().length < 2) return pushToast("Укажите имя", "err");
          if (!contact.trim()) return pushToast("Оставьте e-mail или телефон для ответа", "err");
          if (text.trim().length < 10) return pushToast("Опишите вопрос подробнее (мин. 10 символов)", "err");
          sendSupport(`Обращение с сайта · ${topic}\nОт: ${name} (${contact})\n${text.trim()}`);
          setSent(true);
        }}
      >
        <label className="block">
          <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Имя</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Как к вам обращаться" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
        </label>
        <label className="block">
          <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">E-mail или телефон</span>
          <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="you@example.com" className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand-400" />
        </label>
        <label className="block sm:col-span-2">
          <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Тема</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full h-10 rounded-lg border border-line px-3 text-[13px] outline-none">
            {["Заказ", "Оплата и возврат", "Продажа и выплаты", "Безопасность аккаунта", "Другое"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="block text-[11px] font-bold uppercase text-ink-3 mb-1">Сообщение</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Опишите ситуацию: номер заказа, что произошло, чего ожидаете" className="w-full h-24 rounded-lg border border-line p-2.5 text-[13px] outline-none focus:border-brand-400" />
        </label>
        <div className="sm:col-span-2 flex items-center gap-2">
          <button type="submit" className="btn btn-primary h-10 px-5 text-[13px]">Отправить</button>
          <button type="button" onClick={() => sendSupport("Здравствуйте! Подскажите, пожалуйста, по заказу.")} className="btn btn-ghost h-10 px-4 text-[13px]">Сразу в чат</button>
        </div>
      </form>
    </div>
  );
}
