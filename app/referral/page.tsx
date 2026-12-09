"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/lib/icons";
import { formatPrice } from "@/lib/catalog";

export default function ReferralPage() {
  const { pushToast, state, registerReferral } = useStore();
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://playerok-clone-two.vercel.app").replace(/\/$/, "");
  const [link, setLink] = useState(`${origin}/r/player`);
  const [nick, setNick] = useState("");
  const invited = state.referral.invited;
  const earned = state.referral.earned;

  useEffect(() => {
    const code = (state.user?.name ?? "player").toLowerCase().replace(/[^a-z0-9]/g, "") || "player";
    setLink(`${origin}/r/${code || "player"}`);
  }, [state.user, origin]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      pushToast("Ссылка скопирована");
    } catch {
      pushToast("Скопируйте ссылку вручную", "info");
    }
  };

  const share = async () => {
    const text = `Заходи на Playerok — игровая валюта, донат и подписки с гарантией сделки. Мой промокод на первый заказ: ${link}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Playerok", text, url: link });
        return;
      } catch {}
    }
    copy();
  };

  return (
    <div className="container-page pt-6 max-w-[980px]">
      <div className="rounded-[22px] overflow-hidden relative">
        <img src="/img/promo-friends.jpg" alt="" className="w-full h-[220px] sm:h-[280px] object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(6,58,32,.88), rgba(10,90,45,.55) 55%, transparent)" }} />
        <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-center max-w-[520px] text-white">
          <span className="text-[11px] font-bold uppercase tracking-[.2em] text-white/70">Реферальная программа</span>
          <h1 className="mt-1.5 text-[26px] sm:text-[34px] font-black leading-tight">Зови друзей — получай 10%</h1>
          <p className="mt-1.5 text-[13px] text-white/85">Приглашайте друзей и получайте 10% от их первой покупки на баланс, а они — скидку 5% на первый заказ.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-3 mt-4">
        <div className="card p-5">
          <div className="font-bold text-[15px]">Ваша ссылка</div>
          <div className="mt-2 flex gap-2">
            <input readOnly value={link} className="flex-1 h-10 rounded-lg border border-line px-3 text-[12.5px] bg-soft" />
            <button onClick={copy} className="btn btn-primary h-10 px-4 text-[13px]"><Icon name="copy" size={15} /> Копировать</button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { l: "Приглашено", v: invited },
              { l: "Заработано", v: formatPrice(earned) },
              { l: "Бонус за друга", v: "100 ₽" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-soft p-3">
                <div className="text-[10.5px] uppercase font-bold text-ink-3">{s.l}</div>
                <div className="text-[16px] font-extrabold">{s.v}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-[1fr_auto_auto] gap-2">
            <input
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              placeholder="@никнейм друга"
              className="h-10 rounded-lg border border-line px-3 text-[12.5px] outline-none focus:border-brand-400"
            />
            <button onClick={() => { registerReferral(nick); setNick(""); }} className="btn btn-primary h-10 px-4 text-[12.5px]">Пригласить</button>
            <button onClick={share} className="btn btn-outline h-10 px-3 text-[12.5px]"><Icon name="send" size={14} /> Поделиться</button>
          </div>
          <p className="mt-2 text-[11.5px] text-ink-3">
            Бонус зачисляется на баланс сразу после приглашения: 100 ₽ вам и скидка 5% другу на первый заказ.
          </p>
        </div>

        <div className="card p-5">
          <div className="font-bold text-[15px] mb-2">Как это работает</div>
          <ol className="space-y-2.5">
            {[
              "Скопируйте ссылку и отправьте друзьям",
              "Друг регистрируется и делает первую покупку",
              "Вы получаете 10% от суммы на баланс",
              "Друг получает скидку 5% на первый заказ",
            ].map((t, i) => (
              <li key={t} className="flex gap-2.5">
                <span className="w-6 h-6 rounded-full bg-brand-50 text-brand-600 text-[11px] font-extrabold flex items-center justify-center shrink-0">{i + 1}</span>
                <span className="text-[12.5px] text-ink-2">{t}</span>
              </li>
            ))}
          </ol>
          <Link href="/wallet" className="btn btn-light-blue h-9 w-full mt-3 text-[12px]">Вывести бонусы</Link>
        </div>
      </div>

      <div className="card p-5 mt-3">
        <div className="font-bold text-[14px]">Правила программы</div>
        <ul className="mt-2 space-y-1.5 text-[12.5px] text-ink-2">
          {[
            "Бонус начисляется после подтверждения первой покупки приглашённого",
            "Сумма бонуса — 10% от суммы заказа без учёта доставки",
            "Нельзя приглашать собственные аккаунты — такие бонусы аннулируются",
            "Бонусы можно тратить на заказы или выводить после 500 ₽ накоплений",
          ].map((t) => (
            <li key={t} className="flex gap-1.5"><Icon name="check" size={13} className="text-good mt-0.5 shrink-0" /> {t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
