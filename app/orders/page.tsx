"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore, Order } from "@/lib/store";
import { useSession } from "@/lib/session";
import { api, type ServerOrder } from "@/lib/api";
import { Bubble } from "@/components/Bubble";
import { formatPrice } from "@/lib/catalog";
import { Icon, Stars } from "@/lib/icons";
import { ProductImage } from "@/components/ListingCard";
import { LISTING_BY_SLUG } from "@/lib/catalog";

const STATUS: Record<string, { label: string; cls: string }> = {
  waiting_payment: { label: "Ожидает оплаты", cls: "bg-[#FFF4E8] text-warn" },
  processing: { label: "В обработке", cls: "bg-brand-50 text-brand-600" },
  delivered: { label: "Ожидает подтверждения", cls: "bg-[#E8F7EE] text-good" },
  completed: { label: "Завершён", cls: "bg-soft text-ink-2" },
  cancelled: { label: "Отменён", cls: "bg-[#FDEFF3] text-bad" },
};

const SERVER_STATUS: Record<string, { label: string; tone: string }> = {
  paid: { label: "Оплачен · в эскроу", tone: "bg-amber-100 text-amber-800" },
  delivered: { label: "Выдан · ждёт подтверждения", tone: "bg-blue-100 text-blue-800" },
  completed: { label: "Завершён", tone: "bg-[#E8F7EE] text-good" },
  cancelled: { label: "Отменён", tone: "bg-soft text-ink-2" },
  refunded: { label: "Возврат средств", tone: "bg-soft text-ink-2" },
  disputed: { label: "Спор открыт", tone: "bg-red-100 text-bad" },
  pending_payment: { label: "Ожидает оплаты", tone: "bg-soft text-ink-2" },
};

function ServerOrderCard({ order, onChange }: { order: ServerOrder; onChange: () => void }) {
  const { pushToast } = useStore();
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [showDispute, setShowDispute] = useState(false);
  const st = SERVER_STATUS[order.status] ?? { label: order.status, tone: "bg-soft text-ink-2" };

  const act = async (action: "complete" | "refund" | "dispute" | "deliver") => {
    setBusy(true);
    const res = await api.orderAction(order.id, action, reason);
    setBusy(false);
    if (!res.ok) return pushToast(res.error, "err");
    pushToast(
      action === "complete"
        ? "Получение подтверждено, деньги переведены продавцу"
        : action === "refund"
          ? "Заказ отменён, средства возвращены на баланс"
          : action === "dispute"
            ? "Спор открыт, деньги остаются в эскроу"
            : "Товар отмечен как выданный"
    );
    setShowDispute(false);
    setReason("");
    onChange();
  };

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11.5px] text-ink-3">{order.id}</span>
        <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${st.tone}`}>{st.label}</span>
        <span className="ml-auto text-[13px] font-extrabold">{formatPrice(order.amount)}</span>
      </div>
      <div className="mt-2 space-y-1">
        {order.items.map((i) => (
          <div key={i.listingId} className="text-[12.5px]">
            <span className="font-semibold">{i.title}</span> <span className="text-ink-3">× {i.qty}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 text-[11px] text-ink-3">
        Комиссия площадки {formatPrice(order.commission)} · продавцу {formatPrice(order.payout)} · {new Date(order.createdAt).toLocaleString("ru-RU")}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(order.status === "paid" || order.status === "delivered") && (
          <button disabled={busy} onClick={() => void act("complete")} className="btn btn-primary h-8 px-3 text-[11.5px] disabled:opacity-60">
            Подтвердить получение
          </button>
        )}
        {order.status === "paid" && (
          <button disabled={busy} onClick={() => void act("refund")} className="btn btn-outline h-8 px-3 text-[11.5px] disabled:opacity-60">
            Отменить и вернуть деньги
          </button>
        )}
        {(order.status === "paid" || order.status === "delivered") && !showDispute && (
          <button onClick={() => setShowDispute(true)} className="btn btn-ghost h-8 px-3 text-[11.5px] text-bad">
            Открыть спор
          </button>
        )}
      </div>

      {showDispute && (
        <div className="mt-2 rounded-xl border border-line p-2.5">
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Опишите проблему: что не пришло, что не так с товаром…"
            className="h-20 w-full rounded-lg border border-line p-2 text-[12px] outline-none focus:border-brand-400"
          />
          <div className="mt-1.5 flex gap-1.5">
            <button disabled={busy || reason.trim().length < 10} onClick={() => void act("dispute")} className="btn btn-primary h-8 px-3 text-[11.5px] disabled:opacity-60">
              Отправить в модерацию
            </button>
            <button onClick={() => setShowDispute(false)} className="btn btn-ghost h-8 px-3 text-[11.5px]">Отмена</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  const { ready, state, pushToast } = useStore();
  const session = useSession();
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [open, setOpen] = useState<string | null>(null);

  if (!ready) return <div className="container-page py-20 text-center text-ink-3">Загрузка…</div>;

  const orders = state.orders.filter((o) =>
    filter === "all" ? true : filter === "active" ? o.status !== "completed" && o.status !== "cancelled" : o.status === "completed" || o.status === "cancelled"
  );

  return (
    <div className="container-page pt-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="font-extrabold text-[26px] tracking-[-.02em]">Мои заказы</h1>
          <p className="text-[13px] text-ink-2 mt-0.5">История покупок, чаты и подтверждение получения</p>
        </div>
        <div className="flex gap-1.5">
          {[
            { id: "all" as const, label: "Все" },
            { id: "active" as const, label: "Активные" },
            { id: "done" as const, label: "Завершённые" },
          ].map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={`chip ${filter === f.id ? "chip-active" : ""}`}>{f.label}</button>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card p-10 mt-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-soft mx-auto flex items-center justify-center text-ink-3"><Icon name="history" size={28} /></div>
          <div className="mt-3 font-bold text-[15px]">Заказов пока нет</div>
          <p className="text-[13px] text-ink-2 mt-1">Выберите товар в каталоге — заказ появится здесь сразу после оплаты.</p>
          <Link href="/catalog" className="btn btn-primary h-10 px-5 mt-3 text-[13px]">В каталог</Link>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} open={open === o.id} onToggle={() => setOpen(open === o.id ? null : o.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({ order, open, onToggle }: { order: Order; open: boolean; onToggle: () => void }) {
  const { confirmOrder, cancelOrder, sendMessage, addReview, sendSupport, pushToast } = useStore();
  const session = useSession();
  const [msg, setMsg] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const st = STATUS[order.status];

  return (
    <div className="card overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center gap-2.5 p-3 text-left hover:bg-soft/60 sm:gap-3 sm:p-4">
        <div className="flex -space-x-2 shrink-0">
          {order.items.slice(0, 3).map((it) => {
            const l = LISTING_BY_SLUG[it.slug];
            return <div key={it.slug} className="w-11 h-11 rounded-lg overflow-hidden ring-2 ring-white">{l ? <ProductImage listing={l} /> : <div className="w-full h-full bg-soft" />}</div>;
          })}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-[14px]">Заказ {order.number}</span>
            <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md ${st.cls}`}>{st.label}</span>
          </div>
          <div className="text-[12px] text-ink-2 mt-0.5 truncate">
            {order.items.map((i) => i.title).join(", ")}
          </div>
          <div className="text-[11px] text-ink-3 mt-0.5">{new Date(order.createdAt).toLocaleString("ru-RU")} · {order.payment}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-extrabold text-[15px]">{formatPrice(order.total)}</div>
          <div className="text-[11px] text-brand-600 font-semibold">{open ? "Свернуть" : "Подробнее"}</div>
        </div>
      </button>

      {open && (
        <div className="grid gap-4 border-t border-line p-3 sm:p-4 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="font-bold text-[13px] mb-2">Состав заказа</div>
            <div className="divide-y divide-line">
              {order.items.map((it) => {
                const l = LISTING_BY_SLUG[it.slug];
                return (
                  <div key={it.slug} className="py-2 flex items-center gap-3">
                    <div className="w-11 shrink-0">{l ? <ProductImage listing={l} /> : <div className="w-11 h-11 bg-soft rounded-lg" />}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12.5px] font-semibold line-clamp-1">{it.title}</div>
                      <div className="text-[11px] text-ink-3">Продавец: {it.sellerSlug} · {it.qty} шт.</div>
                    </div>
                    <div className="text-[12.5px] font-bold">{formatPrice(it.price * it.qty)}</div>
                    <Link href={`/products/${it.slug}`} className="text-[11px] font-semibold text-brand-600">Открыть</Link>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 rounded-xl bg-soft p-3 text-[12px] text-ink-2 flex gap-2">
              <Icon name="shield" size={16} className="text-good shrink-0" />
              Пока вы не подтвердите получение, деньги остаются на счёте Playerok. Если товар не выдан — откройте спор.
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {order.status === "delivered" && (
                <>
                  <button onClick={() => { confirmOrder(order.id); onToggle(); }} className="btn btn-primary h-10 px-4 text-[13px]">
                    <Icon name="check" size={15} /> Подтвердить получение
                  </button>
                  <button
                    onClick={() => {
                      sendSupport(`Спор по заказу ${order.number}: товар не соответствует описанию. Прошу помочь с возвратом.`);
                      pushToast("Спор открыт. Поддержка ответила в чате", "info");
                    }}
                    className="btn btn-outline h-10 px-4 text-[13px]"
                  >
                    Открыть спор
                  </button>
                </>
              )}
              {(order.status === "processing" || order.status === "waiting_payment") && (
                <button onClick={() => cancelOrder(order.id)} className="btn btn-outline h-10 px-4 text-[13px] text-bad">Отменить заказ</button>
              )}
              {(order.status === "completed" || order.status === "delivered") && !order.reviewed && (
                <div className="w-full rounded-xl border border-line p-3 mt-1">
                  <div className="text-[13px] font-bold">Оцените продавца</div>
                  <div className="flex items-center gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} onClick={() => setRating(n)} className={n <= rating ? "text-[#FFB020]" : "text-line"}>
                        <Icon name="star" size={20} />
                      </button>
                    ))}
                    <span className="text-[12px] text-ink-3 ml-1">{rating}/5</span>
                  </div>
                  <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Расскажите, как прошла сделка…" className="mt-2 w-full h-16 rounded-lg border border-line p-2 text-[12.5px] outline-none focus:border-brand-400" />
                  <button
                    onClick={async () => {
                      if (reviewText.trim().length < 5) return pushToast("Напишите пару слов о сделке (минимум 5 символов)", "err");
                      // отзыв по серверному заказу публикуется только после проверки владельца и статуса
                      const serverOrder = session.orders.find((o) => o.items.some((i) => i.title === order.items[0]?.title) && o.status === "completed");
                      if (serverOrder) {
                        const res = await api.leaveReview({ orderId: serverOrder.id, rating, text: reviewText });
                        if (!res.ok) return pushToast(res.error, "err");
                        pushToast("Отзыв опубликован");
                      }
                      addReview(order.id, rating, reviewText);
                      setReviewText("");
                    }}
                    className="btn btn-primary h-9 px-4 text-[12.5px] mt-2"
                  >
                    Опубликовать отзыв
                  </button>
                </div>
              )}
              {order.reviewed && (
                <div className="text-[12px] font-semibold text-good inline-flex items-center gap-1"><Icon name="check" size={14} /> Отзыв опубликован</div>
              )}
            </div>
          </div>

          <div className="flex h-[380px] flex-col overflow-hidden rounded-xl border border-line">
            <div className="px-3 py-2 border-b border-line flex items-center gap-2 bg-soft">
              <span className="w-2 h-2 rounded-full bg-good" />
              <span className="text-[12.5px] font-bold">Чат с продавцом {order.items[0]?.sellerSlug}</span>
            </div>
            <div className="flex-1 overflow-auto p-3 space-y-2">
              {order.messages.map((m) => <Bubble key={m.id} m={m} />)}
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(order.id, msg); setMsg(""); }}
              className="p-2 border-t border-line flex gap-1.5"
            >
              <input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Сообщение…" className="flex-1 h-9 rounded-lg border border-line px-2.5 text-[12.5px] outline-none focus:border-brand-400" />
              <button type="submit" className="w-9 h-9 rounded-lg bg-brand-500 text-white flex items-center justify-center"><Icon name="send" size={15} /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
