import Link from "next/link";
import { Icon } from "@/lib/icons";

export const metadata = { title: "Как это работает" };

export default function HowItWorks() {
  const steps = [
    { n: 1, t: "Выберите товар", d: "Найдите игру или приложение, выберите товар. Обратите внимание на метку «Автовыдача» — такие товары выдаются моментально после оплаты." },
    { n: 2, t: "Оплатите безопасно", d: "Оплачивайте картой, через СБП или с баланса Playerok. Деньги замораживаются на защищённом счёте площадки, а не уходят напрямую продавцу." },
    { n: 3, t: "Получите товар", d: "Продавец выдаёт товар в чате заказа. При автовыдаче — робот высылает код, подарок или пополняет ваш аккаунт автоматически." },
    { n: 4, t: "Подтвердите получение", d: "Проверьте товар и нажмите «Подтвердить получение». Только после этого продавец получает деньги. Если что-то не так — откройте спор." },
  ];
  return (
    <div className="container-page pt-6 max-w-[1000px]">
      <h1 className="font-extrabold text-[30px] sm:text-[34px] tracking-[-.02em]">Как это работает</h1>
      <p className="text-[14px] text-ink-2 mt-2 max-w-[640px]">
        Playerok — маркетплейс, где безопасность покупки обеспечивает гарант: деньги переходят продавцу только после того, как вы подтвердите получение товара.
      </p>

      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {steps.map((s) => (
          <div key={s.n} className="card p-4">
            <span className="w-8 h-8 rounded-full bg-brand-500 text-white font-extrabold flex items-center justify-center">{s.n}</span>
            <div className="font-bold text-[15px] mt-2.5">{s.t}</div>
            <p className="text-[13px] text-ink-2 mt-1 leading-relaxed">{s.d}</p>
          </div>
        ))}
      </div>

      <div className="card p-5 mt-4">
        <h2 className="font-extrabold text-[18px]">Гарантии и защита средств</h2>
        <div className="mt-3 grid sm:grid-cols-3 gap-3">
          {[
            { i: "shield", t: "Гарант", d: "Деньги хранятся у площадки до подтверждения" },
            { i: "refresh", t: "Возврат", d: "100% возврат, если товар не получен" },
            { i: "chat", t: "Поддержка", d: "Споры решаем в течение 24 часов" },
          ].map((f) => (
            <div key={f.t} className="rounded-xl bg-soft p-3">
              <Icon name={f.i as never} size={18} className="text-brand-600" />
              <div className="font-bold text-[13.5px] mt-1.5">{f.t}</div>
              <p className="text-[12px] text-ink-2 mt-0.5">{f.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/catalog" className="btn btn-primary h-10 px-5 text-[13px]">Начать покупки</Link>
          <Link href="/seller" className="btn btn-outline h-10 px-5 text-[13px]">Стать продавцом</Link>
        </div>
      </div>

      <div className="card p-5 mt-4">
        <h2 className="font-extrabold text-[18px]">Частые вопросы</h2>
        <div className="mt-3 space-y-2">
          {[
            ["Что такое автовыдача?", "Это автоматическая выдача товара сразу после оплаты. Робот проверяет заказ и выдаёт код, подарок или пополнение без участия продавца."],
            ["Нужно ли передавать пароль от аккаунта?", "В большинстве случаев нет. Если товар требует входа — используйте одноразовую ссылку или QR-код. Никогда не передавайте пароль от Telegram или e-mail."],
            ["Когда продавец получает деньги?", "Только после того, как вы нажмёте «Подтвердить получение». Если товар не выдан — можно отменить заказ и вернуть деньги."],
            ["Как получить токены?", "4% от каждого заказа начисляются токенами. Токены можно потратить на скидки и билеты розыгрышей."],
          ].map(([q, a]) => (
            <details key={q} className="rounded-xl border border-line p-3 group">
              <summary className="text-[13.5px] font-bold cursor-pointer list-none flex items-center justify-between">
                {q}
                <Icon name="chevron-down" size={16} className="text-ink-3 group-open:rotate-180 transition" />
              </summary>
              <p className="text-[13px] text-ink-2 mt-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
