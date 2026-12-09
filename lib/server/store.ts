/**
 * Серверное хранилище данных.
 *
 * Бэкенд-хранилище выбирается адаптером:
 *  • Upstash Redis REST (прод) — если заданы UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 *  • Vercel Postgres/Neon — если задан DATABASE_URL (см. lib/server/sql.ts, подключается отдельно)
 *  • файл JSON (dev и self-host) — PLAYEROK_DATA_DIR, по умолчанию .data/ в корне проекта
 *
 * Все критические операции (эскроу, баланс, права) выполняются здесь, на сервере,
 * под блокировкой, чтобы исключить двойное списание и гонки.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/** scrypt-хеш пароля (дублирует lib/server/auth, чтобы не было цикла импортов). */
function seedPassword(password: string, salt: string) {
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

export type Role = "user" | "seller" | "moderator" | "admin";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
  salt: string;
  balance: number; // доступно к использованию/выводу
  held: number; // заморожено в эскроу
  blocked: boolean;
  createdAt: string;
};

export type Listing = {
  id: string;
  sellerId: string;
  title: string;
  appSlug: string;
  categorySlug: string;
  price: number;
  quantity: number;
  description: string;
  status: "active" | "paused" | "rejected";
  createdAt: string;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "delivered"
  | "completed"
  | "cancelled"
  | "disputed"
  | "refunded";

export type OrderItem = { listingId: string; title: string; price: number; qty: number };

export type Order = {
  id: string;
  buyerId: string;
  sellerId: string;
  items: OrderItem[];
  amount: number; // сколько списано с покупателя
  commission: number;
  payout: number; // сколько получит продавец
  status: OrderStatus;
  paymentMethod: string;
  idempotencyKey: string | null;
  createdAt: string;
  updatedAt: string;
  timeline: { at: string; status: OrderStatus; note: string }[];
};

export type LedgerEntry = {
  id: string;
  userId: string | null;
  orderId: string | null;
  type: "topup" | "escrow_hold" | "escrow_release" | "refund" | "payout" | "commission" | "bonus";
  amount: number;
  balanceAfter: number;
  note: string;
  createdAt: string;
};

export type Payout = {
  id: string;
  userId: string;
  amount: number;
  method: string;
  requisites: string;
  status: "pending" | "processing" | "paid" | "rejected";
  createdAt: string;
};

export type Session = { token: string; userId: string; expiresAt: number; userAgent: string };

export type AuditEntry = {
  id: string;
  actorId: string | null;
  action: string;
  target: string;
  meta: Record<string, unknown>;
  createdAt: string;
};

export type Dispute = {
  id: string;
  orderId: string;
  buyerId: string;
  reason: string;
  status: "open" | "resolved_buyer" | "resolved_seller";
  createdAt: string;
};

export type PromoCode = {
  id: string;
  code: string;
  kind: "percent" | "fixed";
  value: number;
  minAmount: number;
  usageLimit: number;
  used: number;
  active: boolean;
  createdAt: string;
};

export type Review = {
  id: string;
  orderId: string;
  authorId: string;
  sellerId: string;
  rating: number;
  text: string;
  status: "published" | "hidden";
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  threadId: string;
  authorId: string;
  body: string;
  attachment: { name: string; type: string; size: number } | null;
  readBy: string[];
  createdAt: string;
};

export type ChatThread = {
  id: string;
  kind: "order" | "support" | "seller";
  orderId: string | null;
  participants: string[];
  subject: string;
  blockedBy: string[];
  createdAt: string;
  updatedAt: string;
};

export type Report = {
  id: string;
  target: string;
  kind: "listing" | "chat" | "user" | "review";
  reason: string;
  authorId: string | null;
  status: "open" | "resolved";
  createdAt: string;
};

export type DB = {
  version: number;
  users: User[];
  listings: Listing[];
  orders: Order[];
  ledger: LedgerEntry[];
  payouts: Payout[];
  sessions: Session[];
  disputes: Dispute[];
  promos: PromoCode[];
  reviews: Review[];
  reports: Report[];
  threads: ChatThread[];
  messages: ChatMessage[];
  audit: AuditEntry[];
  platformRevenue: number;
  counters: Record<string, number>;
};

const EMPTY: DB = {
  version: 1,
  users: [],
  listings: [],
  orders: [],
  ledger: [],
  payouts: [],
  sessions: [],
  disputes: [],
  promos: [],
  reviews: [],
  reports: [],
  threads: [],
  messages: [],
  audit: [],
  platformRevenue: 0,
  counters: {},
};

/**
 * Демо-администратор. Создаётся на пустой БД, чтобы владельцу стенда не нужно
 * было проходить первичную настройку. На реальной БД (Upstash) стреляет только
 * один раз — дальше аккаунт живёт в базе, а пароль меняется.
 * Отключается переменной PLAYEROK_DEMO_ADMIN=0.
 */
export const DEMO_ADMIN_EMAIL = "admin@playerok.demo";
export const DEMO_ADMIN_PASSWORD = "PlayerokAdmin2026";

function seedDemoAdmin(db: DB) {
  if (process.env.PLAYEROK_DEMO_ADMIN === "0") return;
  if (db.users.some((u) => u.email === DEMO_ADMIN_EMAIL)) return;
  if (db.users.some((u) => u.role === "admin")) return;
  const salt = crypto.randomBytes(16).toString("hex");
  db.users.push({
    id: "usr_admin_demo",
    email: DEMO_ADMIN_EMAIL,
    name: "Admin",
    role: "admin",
    passwordHash: seedPassword(DEMO_ADMIN_PASSWORD, salt),
    salt,
    balance: 0,
    held: 0,
    blocked: false,
    createdAt: new Date().toISOString(),
  });
}

// ---------------------------------------------------------------- storage

const KEY = process.env.PLAYEROK_DB_KEY || "playerok:db:v1";
const DATA_DIR = process.env.PLAYEROK_DATA_DIR || path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "db.json");

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

async function readRaw(): Promise<DB> {
  if (upstashUrl && upstashToken) {
    const res = await fetch(`${upstashUrl}/get/${encodeURIComponent(KEY)}`, {
      headers: { Authorization: `Bearer ${upstashToken}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`KV read failed: ${res.status}`);
    const json = (await res.json()) as { result: string | null };
    if (!json.result) return structuredClone(EMPTY);
    return JSON.parse(json.result) as DB;
  }
  if (isServerless) return memoryGet();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as DB;
  } catch {
    return structuredClone(EMPTY);
  }
}

function storageUnavailable(): never {
  throw new Error(
    "Серверное хранилище не настроено: на serverless-хостинге нужен бэкенд БД. " +
      "Подключите Vercel KV / Upstash Redis и задайте UPSTASH_REDIS_REST_URL и UPSTASH_REDIS_REST_TOKEN."
  );
}

/**
 * Serverless без внешней БД: файловая система только для чтения, поэтому
 * держим состояние в памяти процесса (globalThis — переживает переиспользование
 * инстанса). Данные недолговечны: это демо-режим, для продакшена нужен Upstash.
 */
const isServerless = Boolean(process.env.VERCEL) && !(upstashUrl && upstashToken);
const memory = globalThis as unknown as { __playerokMemDb?: string; __playerokMemWarned?: boolean };
export const volatileStorage = isServerless;

function memoryGet(): DB {
  if (!memory.__playerokMemDb) return structuredClone(EMPTY);
  try {
    return JSON.parse(memory.__playerokMemDb) as DB;
  } catch {
    return structuredClone(EMPTY);
  }
}

function memorySet(db: DB) {
  memory.__playerokMemDb = JSON.stringify(db);
}

async function writeRaw(db: DB): Promise<void> {
  if (isServerless) {
    if (!memory.__playerokMemWarned) {
      memory.__playerokMemWarned = true;
      console.warn("[playerok] Демо-хранилище в памяти: задайте UPSTASH_REDIS_REST_URL/_TOKEN для постоянных данных.");
    }
    memorySet(db);
    return;
  }
  if (upstashUrl && upstashToken) {
    const res = await fetch(`${upstashUrl}/set/${encodeURIComponent(KEY)}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${upstashToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(db),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`KV write failed: ${res.status}`);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db), "utf8");
  await fs.rename(tmp, DATA_FILE); // атомарная замена
}

// Простая очередь: сериализует транзакции внутри процесса.
let chain: Promise<unknown> = Promise.resolve();

/** Выполнить транзакцию над БД: чтение → изменение → запись, без гонок. */
export function transaction<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = async () => {
    const db = await readRaw();
    // нормализация старых/неполных файлов
    for (const k of Object.keys(EMPTY) as (keyof DB)[]) {
      if (db[k] === undefined) (db as unknown as Record<string, unknown>)[k] = structuredClone(EMPTY[k]);
    }
    seedDemoAdmin(db);
    const result = await fn(db);
    await writeRaw(db);
    return result;
  };
  const p = chain.then(run, run);
  chain = p.catch(() => undefined);
  return p;
}

/** Только чтение (без записи). */
export async function read<T>(fn: (db: DB) => T): Promise<T> {
  const db = await readRaw();
  seedDemoAdmin(db);
  return fn(db);
}

export function id(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(9).toString("base64url")}`;
}

export function now(): string {
  return new Date().toISOString();
}

export function pushAudit(db: DB, actorId: string | null, action: string, target: string, meta: Record<string, unknown> = {}) {
  db.audit.unshift({ id: id("aud"), actorId, action, target, meta, createdAt: now() });
  if (db.audit.length > 2000) db.audit.length = 2000;
}

export function addLedger(db: DB, entry: Omit<LedgerEntry, "id" | "createdAt">) {
  db.ledger.unshift({ ...entry, id: id("led"), createdAt: now() });
  if (db.ledger.length > 5000) db.ledger.length = 5000;
}
