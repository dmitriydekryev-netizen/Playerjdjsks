/**
 * Бизнес-логика маркетплейса: заказы, серверный эскроу, выплаты, споры.
 *
 * Модель эскроу:
 *  1. Покупатель «платит» → деньги уходят с balance на hold (escrow_hold),
 *     создаётся заказ в статусе paid.
 *  2. Продавец выдаёт товар → delivered.
 *  3. Покупатель подтверждает → completed: из held продавца формируется payout
 *     минус комиссия площадки, комиссия записывается в platformRevenue.
 *  4. Отмена/спор → refund: held возвращается покупателю полностью.
 */

import { addLedger, id, now, pushAudit, read, transaction, type DB, type Listing, type Order, type OrderStatus } from "./store";
import { ensureCatalogListing } from "./catalogSync";
import { ensureDefaultPromos } from "./promos";

export const COMMISSION_RATE = 0.2;
export const MIN_PAYOUT = 500;

export class DomainError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/**
 * Заказ из витрины каталога (slug каталога) — материализуем листинг в БД
 * и делегируем в createOrder по id. Используется API /api/orders при покупке
 * карточек статического каталога.
 */
export async function createCatalogOrder(input: {
  buyerId: string;
  slug: string;
  qty: number;
  paymentMethod: string;
  idempotencyKey?: string | null;
  promoCode?: string | null;
}): Promise<Order> {
  const listingId = await transaction((db) => ensureCatalogListing(db, input.slug));
  if (!listingId) throw new DomainError(404, "Товар не найден");
  return createOrder({ ...input, listingId });
}

const next = (s: OrderStatus, note: string, t: Order): void => {
  t.status = s;
  t.updatedAt = now();
  t.timeline.push({ at: t.updatedAt, status: s, note });
};

export type CreateOrderInput = {
  buyerId: string;
  listingId: string;
  qty: number;
  paymentMethod: string;
  idempotencyKey?: string | null;
  promoCode?: string | null;
};

/** Создать заказ: проверка остатков, списание, эскроу. */
export async function createOrder(input: CreateOrderInput): Promise<Order> {
  if (!Number.isInteger(input.qty) || input.qty < 1 || input.qty > 50) {
    throw new DomainError(400, "Некорректное количество");
  }
  return transaction((db: DB) => {
    if (input.idempotencyKey) {
      const existing = db.orders.find((o) => o.idempotencyKey === input.idempotencyKey && o.buyerId === input.buyerId);
      if (existing) return existing; // идемпотентность: повторный запрос не списывает деньги
    }
    const listing = db.listings.find((l) => l.id === input.listingId);
    if (!listing || listing.status !== "active") throw new DomainError(404, "Товар недоступен");
    if (listing.sellerId === input.buyerId) throw new DomainError(400, "Нельзя купить собственный товар");
    if (listing.quantity < input.qty) throw new DomainError(409, "Недостаточно товара у продавца");

    const buyer = db.users.find((u) => u.id === input.buyerId);
    if (!buyer) throw new DomainError(401, "Покупатель не найден");
    if (buyer.blocked) throw new DomainError(403, "Аккаунт заблокирован");

    const gross = listing.price * input.qty;
    ensureDefaultPromos(db);

    // промокод проверяется и применяется на сервере, клиент не может подменить скидку
    let discount = 0;
    let promo: (typeof db.promos)[number] | undefined;
    if (input.promoCode) {
      const code = input.promoCode.trim().toUpperCase();
      promo = db.promos.find((p) => p.code === code);
      if (!promo || !promo.active) throw new DomainError(400, "Промокод недействителен");
      if (promo.used >= promo.usageLimit) throw new DomainError(409, "Лимит использований промокода исчерпан");
      if (gross < promo.minAmount) throw new DomainError(400, `Промокод действует от ${promo.minAmount} ₽`);
      discount = promo.kind === "percent" ? Math.round((gross * promo.value) / 100) : Math.min(promo.value, gross);
    }
    const amount = Math.max(1, gross - discount);
    if (buyer.balance < amount) throw new DomainError(402, "Недостаточно средств на балансе. Пополните баланс.");
    if (promo) promo.used += 1;

    const commission = Math.round(amount * COMMISSION_RATE);
    const order: Order = {
      id: id("ord"),
      buyerId: buyer.id,
      sellerId: listing.sellerId,
      items: [{ listingId: listing.id, title: listing.title, price: listing.price, qty: input.qty }],
      amount,
      commission,
      payout: amount - commission,
      status: "paid",
      paymentMethod: input.paymentMethod,
      idempotencyKey: input.idempotencyKey ?? null,
      createdAt: now(),
      updatedAt: now(),
      timeline: [
        {
          at: now(),
          status: "paid",
          note: discount > 0 ? `Оплачено со скидкой ${discount} ₽, деньги удерживаются площадкой` : "Оплачено, деньги удерживаются площадкой",
        },
      ],
    };

    // списание с покупателя в эскроу-холд
    buyer.balance -= amount;
    buyer.held += amount;
    listing.quantity -= input.qty;
    if (listing.quantity === 0) listing.status = "paused";

    addLedger(db, {
      userId: buyer.id,
      orderId: order.id,
      type: "escrow_hold",
      amount: -amount,
      balanceAfter: buyer.balance,
      note: `Эскроу по заказу ${order.id}`,
    });
    db.orders.unshift(order);
    pushAudit(db, buyer.id, "order.create", order.id, { amount, listingId: listing.id });
    return order;
  });
}

function orderOrThrow(db: DB, orderId: string): Order {
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new DomainError(404, "Заказ не найден");
  return order;
}

/** Продавец отмечает выдачу товара. */
export async function markDelivered(orderId: string, actorId: string): Promise<Order> {
  return transaction((db) => {
    const order = orderOrThrow(db, orderId);
    if (order.sellerId !== actorId) throw new DomainError(403, "Выдавать товар может только продавец");
    if (order.status !== "paid") throw new DomainError(409, "Заказ не в статусе ожидания выдачи");
    next("delivered", "Продавец выдал товар, ожидается подтверждение покупателя", order);
    pushAudit(db, actorId, "order.delivered", order.id);
    return order;
  });
}

/** Покупатель подтверждает получение → эскроу раскрывается в пользу продавца. */
export async function completeOrder(orderId: string, actorId: string, allowStaff = false): Promise<Order> {
  return transaction((db) => {
    const order = orderOrThrow(db, orderId);
    const actor = db.users.find((u) => u.id === actorId);
    const staff = allowStaff && (actor?.role === "admin" || actor?.role === "moderator");
    if (order.buyerId !== actorId && !staff) throw new DomainError(403, "Подтвердить заказ может только покупатель");
    if (order.status !== "delivered" && order.status !== "paid" && order.status !== "disputed") {
      throw new DomainError(409, "Заказ нельзя подтвердить в текущем статусе");
    }
    const buyer = db.users.find((u) => u.id === order.buyerId);
    const seller = db.users.find((u) => u.id === order.sellerId);
    if (!buyer || !seller) throw new DomainError(500, "Участники заказа не найдены");

    if (buyer.held < order.amount) throw new DomainError(500, "Ошибка эскроу: сумма не зарезервирована");
    buyer.held -= order.amount;
    seller.balance += order.payout;
    db.platformRevenue += order.commission;

    addLedger(db, {
      userId: seller.id,
      orderId: order.id,
      type: "escrow_release",
      amount: order.payout,
      balanceAfter: seller.balance,
      note: `Выплата по заказу ${order.id} (комиссия ${order.commission} ₽)`,
    });
    addLedger(db, {
      userId: null,
      orderId: order.id,
      type: "commission",
      amount: order.commission,
      balanceAfter: db.platformRevenue,
      note: "Комиссия площадки",
    });
    next("completed", "Покупатель подтвердил получение, средства переведены продавцу", order);
    pushAudit(db, actorId, "order.completed", order.id, { payout: order.payout, commission: order.commission });
    return order;
  });
}

/** Отмена/возврат: деньги возвращаются покупателю из эскроу. */
export async function refundOrder(orderId: string, actorId: string, reason: string): Promise<Order> {
  return transaction((db) => {
    const order = orderOrThrow(db, orderId);
    const actor = db.users.find((u) => u.id === actorId);
    if (!actor) throw new DomainError(401, "Пользователь не найден");
    const isParticipant = order.buyerId === actorId || order.sellerId === actorId;
    const isStaff = actor.role === "admin" || actor.role === "moderator";
    if (!isParticipant && !isStaff) throw new DomainError(403, "Нет доступа к заказу");
    if (["completed", "refunded", "cancelled"].includes(order.status)) {
      throw new DomainError(409, "Заказ уже закрыт");
    }

    const buyer = db.users.find((u) => u.id === order.buyerId);
    if (!buyer) throw new DomainError(500, "Покупатель не найден");
    buyer.held = Math.max(0, buyer.held - order.amount);
    buyer.balance += order.amount;

    // вернуть остаток товара на витрину
    for (const item of order.items) {
      const listing = db.listings.find((l) => l.id === item.listingId);
      if (listing) {
        listing.quantity += item.qty;
        if (listing.status === "paused") listing.status = "active";
      }
    }

    addLedger(db, {
      userId: buyer.id,
      orderId: order.id,
      type: "refund",
      amount: order.amount,
      balanceAfter: buyer.balance,
      note: `Возврат по заказу ${order.id}: ${reason}`,
    });
    next("refunded", `Возврат средств: ${reason}`, order);
    pushAudit(db, actorId, "order.refund", order.id, { reason });
    return order;
  });
}

/** Покупатель открывает спор. */
export async function openDispute(orderId: string, actorId: string, reason: string): Promise<Order> {
  return transaction((db) => {
    const order = orderOrThrow(db, orderId);
    if (order.buyerId !== actorId) throw new DomainError(403, "Спор может открыть только покупатель");
    if (!["paid", "delivered"].includes(order.status)) throw new DomainError(409, "Спор по этому заказу недоступен");
    const trimmed = reason.trim().slice(0, 1000);
    if (trimmed.length < 10) throw new DomainError(400, "Опишите проблему подробнее (минимум 10 символов)");
    db.disputes.unshift({
      id: id("dsp"),
      orderId: order.id,
      buyerId: actorId,
      reason: trimmed,
      status: "open",
      createdAt: now(),
    });
    next("disputed", "Открыт спор, средства остаются в эскроу", order);
    pushAudit(db, actorId, "order.dispute", order.id, { reason: trimmed });
    return order;
  });
}

/** Пополнение баланса (реальный платёж подтверждается вебхуком платёжной системы). */
export async function topUp(userId: string, amount: number, note: string, externalId?: string): Promise<number> {
  if (!Number.isFinite(amount) || amount <= 0 || amount > 500_000) throw new DomainError(400, "Некорректная сумма");
  return transaction((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new DomainError(404, "Пользователь не найден");
    user.balance += Math.round(amount);
    addLedger(db, {
      userId,
      orderId: null,
      type: "topup",
      amount: Math.round(amount),
      balanceAfter: user.balance,
      note: externalId ? `${note} (${externalId})` : note,
    });
    pushAudit(db, userId, "wallet.topup", userId, { amount });
    return user.balance;
  });
}

/** Заявка на выплату: проверка доступного баланса, резерв средств. */
export async function requestPayout(userId: string, amount: number, method: string, requisites: string) {
  const rounded = Math.round(amount);
  if (!Number.isFinite(amount) || rounded < MIN_PAYOUT) throw new DomainError(400, `Минимальная сумма вывода — ${MIN_PAYOUT} ₽`);
  if (requisites.trim().length < 4) throw new DomainError(400, "Укажите реквизиты для вывода");
  return transaction((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) throw new DomainError(404, "Пользователь не найден");
    if (user.balance < rounded) throw new DomainError(402, "Недостаточно средств для вывода");
    user.balance -= rounded;
    user.held += rounded;
    const payout = {
      id: id("pay"),
      userId,
      amount: rounded,
      method,
      requisites: requisites.trim().slice(0, 200),
      status: "pending" as const,
      createdAt: now(),
    };
    db.payouts.unshift(payout);
    addLedger(db, {
      userId,
      orderId: null,
      type: "payout",
      amount: -rounded,
      balanceAfter: user.balance,
      note: `Заявка на вывод ${payout.id}`,
    });
    pushAudit(db, userId, "payout.request", payout.id, { amount: rounded, method });
    return payout;
  });
}

/** Модерация/админ: обработка заявки на вывод. */
export async function processPayout(payoutId: string, actorId: string, decision: "paid" | "rejected") {
  return transaction((db) => {
    const payout = db.payouts.find((p) => p.id === payoutId);
    if (!payout) throw new DomainError(404, "Заявка не найдена");
    if (payout.status !== "pending") throw new DomainError(409, "Заявка уже обработана");
    const user = db.users.find((u) => u.id === payout.userId);
    if (!user) throw new DomainError(404, "Пользователь не найден");
    user.held = Math.max(0, user.held - payout.amount);
    if (decision === "rejected") user.balance += payout.amount;
    payout.status = decision;
    addLedger(db, {
      userId: user.id,
      orderId: null,
      type: "payout",
      amount: decision === "rejected" ? payout.amount : 0,
      balanceAfter: user.balance,
      note: decision === "paid" ? `Выплата ${payout.id} исполнена` : `Заявка ${payout.id} отклонена, средства возвращены`,
    });
    pushAudit(db, actorId, "payout.process", payout.id, { decision });
    return payout;
  });
}

/** Разрешение спора модератором. */
export async function resolveDispute(disputeId: string, actorId: string, inFavorOf: "buyer" | "seller") {
  const dispute = await read((db) => db.disputes.find((d) => d.id === disputeId));
  if (!dispute) throw new DomainError(404, "Спор не найден");
  if (dispute.status !== "open") throw new DomainError(409, "Спор уже закрыт");
  if (inFavorOf === "buyer") {
    const order = await refundOrder(dispute.orderId, actorId, "спор решён в пользу покупателя");
    await transaction((db) => {
      const d = db.disputes.find((x) => x.id === disputeId);
      if (d) d.status = "resolved_buyer";
      pushAudit(db, actorId, "dispute.resolve", disputeId, { inFavorOf });
    });
    return order;
  }
  const order = await completeOrder(dispute.orderId, actorId, true);
  await transaction((db) => {
    const d = db.disputes.find((x) => x.id === disputeId);
    if (d) d.status = "resolved_seller";
    pushAudit(db, actorId, "dispute.resolve", disputeId, { inFavorOf });
  });
  return order;
}

export function listingOf(db: DB, listingId: string): Listing | undefined {
  return db.listings.find((l) => l.id === listingId);
}
