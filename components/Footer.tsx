import Link from "next/link";
import { Icon } from "@/lib/icons";

const COLS = [
  {
    title: "Покупателям",
    links: [
      ["Как купить", "/how-it-works"],
      ["Гарантии и защита", "/safety"],
      ["Способы оплаты", "/payments"],
      ["Отзывы", "/reviews"],
      ["Помощь", "/help"],
    ],
  },
  {
    title: "Продавцам",
    links: [
      ["Стать продавцом", "/seller"],
      ["Как продавать", "/how-it-works"],
      ["Комиссия площадки", "/payments"],
      ["Центр продавца", "/seller"],
      ["Блог", "/blog"],
    ],
  },
  {
    title: "Компания",
    links: [
      ["О Playerok", "/about"],
      ["Розыгрыши", "/giveaways"],
      ["Контакты", "/contacts"],
      ["Блог", "/blog"],
      ["Вакансии", "/contacts"],
    ],
  },
  {
    title: "Документы",
    links: [
      ["Политика конфиденциальности", "/privacy"],
      ["Пользовательское соглашение", "/agreement"],
      ["Условия продажи", "/terms-of-sale"],
      ["Cookies", "/privacy"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-[24px] tracking-[-1px] text-brand-600">Playerok</span>
              <span className="w-6 h-6 rounded-full gradient-hero items-center justify-center text-white text-[11px] font-extrabold flex">
                ₽
              </span>
            </div>
            <p className="mt-3 text-[13px] text-ink-2 max-w-[280px] leading-relaxed">
              Маркетплейс игровых товаров и услуг. Безопасные сделки, автовыдача 24/7 и тысячи проверенных продавцов.
            </p>
            <div className="mt-4 flex items-center gap-2">
              {[
                { l: "TG", href: "https://t.me", color: "#2AABEE" },
                { l: "VK", href: "https://vk.com", color: "#0077FF" },
                { l: "YT", href: "https://youtube.com", color: "#FF0033" },
                { l: "TT", href: "https://tiktok.com", color: "#111" },
              ].map((s) => (
                <a
                  key={s.l}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-extrabold hover:opacity-85"
                  style={{ background: s.color }}
                  aria-label={s.l}
                >
                  {s.l}
                </a>
              ))}
            </div>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <div className="font-bold text-[13px] mb-3">{c.title}</div>
              <ul className="space-y-2">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-[13px] text-ink-2 hover:text-brand-600">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-t border-line pt-6">
          <div className="flex items-center gap-2 text-[12px] text-ink-2">
            <Icon name="shield" size={16} className="text-good" />
            Безопасная оплата: карты РФ и зарубежные, СБП, ЮMoney
          </div>
          <div className="text-[12px] text-ink-3">
            © {new Date().getFullYear()} Playerok Clone — учебный демо-проект. Не является настоящей площадкой и не связан с playerok.com.
          </div>
        </div>
      </div>
    </footer>
  );
}
