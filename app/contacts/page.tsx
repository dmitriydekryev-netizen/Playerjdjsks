import Link from "next/link";
import { Icon } from "@/lib/icons";
import { ContactForm } from "./ContactForm";
export const metadata = { title: "Контакты" };
export default function Page() {
  return (
    <div className="container-page pt-6 max-w-[900px]">
      <h1 className="font-extrabold text-[28px] tracking-[-.02em]">Контакты</h1>
      <p className="text-[14px] text-ink-2 mt-1">Мы на связи круглосуточно в чате — это самый быстрый способ решить вопрос.</p>
      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {[
          { i: "chat", t: "Чат поддержки", d: "Ответ в течение 5 минут, 24/7", href: "/chats", cta: "Открыть чат" },
          { i: "send", t: "Telegram-канал", d: "@playerok_support — новости и статус", href: "https://t.me/telegram", cta: "Открыть канал" },
          { i: "wallet", t: "Отдел продавцов", d: "Помощь с выплатами и модерацией", href: "/seller", cta: "Центр продавца" },
          { i: "shield", t: "Безопасность", d: "Подозрительные продавцы и споры", href: "/safety", cta: "Правила" },
        ].map((c) => (
          <div key={c.t} className="card p-4">
            <span className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center"><Icon name={c.i as never} size={18} /></span>
            <div className="font-bold text-[14px] mt-2.5">{c.t}</div>
            <p className="text-[12.5px] text-ink-2 mt-0.5">{c.d}</p>
            <a href={c.href} className="btn btn-ghost h-9 px-3 mt-2 text-[12px] inline-flex">{c.cta}</a>
          </div>
        ))}
      </div>
      <ContactForm />

      <div className="card p-5 mt-4">
        <div className="font-bold text-[14px]">Реквизиты (демо)</div>
        <div className="mt-2 text-[12.5px] text-ink-2 space-y-1">
          <div>ООО «Плеерок Демо», ИНН 0000000000</div>
          <div>г. Москва, Пресненская наб., 12 (демо-адрес)</div>
          <div>support@playerok.demo</div>
        </div>
        <p className="mt-2 text-[11.5px] text-ink-3">Проект является учебной демонстрацией и не аффилирован с playerok.com.</p>
      </div>
    </div>
  );
}
