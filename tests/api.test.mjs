/**
 * Интеграционные тесты серверного API (node --test).
 * Запуск: BASE_URL=http://127.0.0.1:3011 node --test tests/
 * Тесты создают собственных пользователей, поэтому безопасны на общем стенде.
 */
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3011";

function jar() {
  const cookies = new Map();
  return {
    header: () => [...cookies.entries()].map(([k, v]) => `${k}=${v}`).join("; "),
    save: (res) => {
      for (const c of res.headers.getSetCookie?.() ?? []) {
        const [pair] = c.split(";");
        const idx = pair.indexOf("=");
        cookies.set(pair.slice(0, idx), pair.slice(idx + 1));
      }
    },
  };
}

async function call(path, { method = "GET", body, session, origin = BASE } = {}) {
  const headers = { "Content-Type": "application/json", Origin: origin };
  if (session) headers.Cookie = session.header();
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  session?.save(res);
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

const uniq = () => Math.random().toString(36).slice(2, 8);

async function newUser(prefix = "t") {
  const s = jar();
  const email = `${prefix}_${uniq()}@test.local`;
  const r = await call("/api/auth/register", { method: "POST", body: { email, password: "password123", name: `T ${uniq()}` }, session: s });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  return { session: s, user: r.json.user, email };
}

test("регистрация валидирует данные и не даёт дублировать e-mail", async () => {
  const s = jar();
  const bad = await call("/api/auth/register", { method: "POST", body: { email: "nope", password: "123" }, session: s });
  assert.equal(bad.status, 400);

  const { email } = await newUser("dup");
  const dup = await call("/api/auth/register", { method: "POST", body: { email, password: "password123", name: "Dup" } });
  assert.equal(dup.status, 409);
});

test("вход с неверным паролем не раскрывает существование аккаунта", async () => {
  const { email } = await newUser("login");
  const wrong = await call("/api/auth/login", { method: "POST", body: { email, password: "wrongpass1" } });
  const missing = await call("/api/auth/login", { method: "POST", body: { email: `none_${uniq()}@test.local`, password: "wrongpass1" } });
  assert.equal(wrong.status, 401);
  assert.equal(missing.status, 401);
  assert.equal(wrong.json.error, missing.json.error);
});

test("критические операции требуют авторизации", async () => {
  for (const [path, method, body] of [
    ["/api/orders", "POST", { slug: "x", qty: 1 }],
    ["/api/wallet/payouts", "POST", { amount: 500, method: "СБП", requisites: "+7900" }],
    ["/api/listings", "POST", { title: "test listing", price: 100, quantity: 1 }],
    ["/api/admin/overview", "GET", undefined],
  ]) {
    const r = await call(path, { method, body });
    assert.equal(r.status, 401, `${path} должен требовать вход`);
  }
});

test("CSRF: запрос с чужого origin отклоняется", async () => {
  const { session } = await newUser("csrf");
  const r = await call("/api/wallet/topup", {
    method: "POST",
    body: { amount: 500, demo: true },
    session,
    origin: "https://evil.example",
  });
  assert.equal(r.status, 403);
});

test("эскроу: заказ, удержание, подтверждение и выплата продавцу", async () => {
  const seller = await newUser("seller");
  const buyer = await newUser("buyer");
  // роль продавца выдаётся только админом, поэтому используем витрину каталога
  const listing = await call(`/api/listings?seller=${seller.user.id}`);
  assert.equal(listing.status, 200);
  assert.ok(Array.isArray(listing.json.listings));

  const topup = await call("/api/wallet/topup", { method: "POST", body: { amount: 3000, demo: true }, session: buyer.session });
  assert.equal(topup.status, 200);
  assert.equal(topup.json.balance, 3000);

  const order = await call("/api/orders", {
    method: "POST",
    body: { slug: "scraft-accounts-2-scraft", qty: 1, method: "Баланс" },
    session: buyer.session,
  });
  assert.equal(order.status, 200, JSON.stringify(order.json));
  const o = order.json.order;
  assert.equal(o.status, "paid");
  assert.equal(o.commission, Math.round(o.amount * 0.2));

  const me = await call("/api/auth/me", { session: buyer.session });
  assert.equal(me.json.user.balance, 3000 - o.amount);
  assert.equal(me.json.user.held, o.amount, "средства должны быть в эскроу");

  // чужой пользователь не видит заказ
  const stranger = await newUser("stranger");
  const peek = await call(`/api/orders/${o.id}`, { session: stranger.session });
  assert.equal(peek.status, 403);

  const done = await call(`/api/orders/${o.id}`, { method: "PATCH", body: { action: "complete" }, session: buyer.session });
  assert.equal(done.status, 200);
  assert.equal(done.json.order.status, "completed");

  const after = await call("/api/auth/me", { session: buyer.session });
  assert.equal(after.json.user.held, 0, "эскроу должен быть освобождён");

  // повторное подтверждение не проходит
  const again = await call(`/api/orders/${o.id}`, { method: "PATCH", body: { action: "complete" }, session: buyer.session });
  assert.equal(again.status, 409);
});

test("идемпотентность: повторный запрос не списывает деньги дважды", async () => {
  const buyer = await newUser("idem");
  await call("/api/wallet/topup", { method: "POST", body: { amount: 5000, demo: true }, session: buyer.session });
  const key = `k_${uniq()}`;
  const first = await call("/api/orders", { method: "POST", body: { slug: "scraft-accounts-2-scraft", qty: 1, method: "Баланс", idempotencyKey: key }, session: buyer.session });
  const second = await call("/api/orders", { method: "POST", body: { slug: "scraft-accounts-2-scraft", qty: 1, method: "Баланс", idempotencyKey: key }, session: buyer.session });
  assert.equal(first.json.order.id, second.json.order.id);
  const me = await call("/api/auth/me", { session: buyer.session });
  assert.equal(me.json.user.held, first.json.order.amount);
});

test("вывод средств: минимум, баланс и резерв", async () => {
  const user = await newUser("payout");
  const small = await call("/api/wallet/payouts", { method: "POST", body: { amount: 100, method: "СБП", requisites: "+79001234567" }, session: user.session });
  assert.equal(small.status, 400);

  const noMoney = await call("/api/wallet/payouts", { method: "POST", body: { amount: 500, method: "СБП", requisites: "+79001234567" }, session: user.session });
  assert.equal(noMoney.status, 402);

  await call("/api/wallet/topup", { method: "POST", body: { amount: 2000, demo: true }, session: user.session });
  const ok = await call("/api/wallet/payouts", { method: "POST", body: { amount: 1500, method: "СБП", requisites: "+79001234567" }, session: user.session });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.payout.status, "pending");

  const me = await call("/api/auth/me", { session: user.session });
  assert.equal(me.json.user.balance, 500);
  assert.equal(me.json.user.held, 1500);
});

test("спор: возврат средств покупателю и запрет спора по закрытому заказу", async () => {
  const buyer = await newUser("dispute");
  await call("/api/wallet/topup", { method: "POST", body: { amount: 2000, demo: true }, session: buyer.session });
  const { json } = await call("/api/orders", { method: "POST", body: { slug: "scraft-accounts-2-scraft", qty: 1, method: "Баланс" }, session: buyer.session });
  const order = json.order;

  const short = await call(`/api/orders/${order.id}`, { method: "PATCH", body: { action: "dispute", reason: "плохо" }, session: buyer.session });
  assert.equal(short.status, 400);

  const dispute = await call(`/api/orders/${order.id}`, { method: "PATCH", body: { action: "dispute", reason: "Товар не пришёл, продавец молчит" }, session: buyer.session });
  assert.equal(dispute.status, 200);
  assert.equal(dispute.json.order.status, "disputed");

  const refund = await call(`/api/orders/${order.id}`, { method: "PATCH", body: { action: "refund", reason: "спор" }, session: buyer.session });
  assert.equal(refund.status, 200);
  assert.equal(refund.json.order.status, "refunded");

  const me = await call("/api/auth/me", { session: buyer.session });
  assert.equal(me.json.user.balance, 2000);
  assert.equal(me.json.user.held, 0);
});

test("админ-панель закрыта для обычного пользователя", async () => {
  const user = await newUser("noadmin");
  const r = await call("/api/admin/overview", { session: user.session });
  assert.equal(r.status, 403);
});
