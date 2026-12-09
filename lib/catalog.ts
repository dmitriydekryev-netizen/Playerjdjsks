// Catalog dataset: games, applications, categories, sellers and generated listings.
// A deterministic pseudo-random generator keeps server and client renders identical.

export type Category = {
  slug: string;
  name: string;
  glyph?: string;
  iconName?: string;
};

export type AppItem = {
  slug: string;
  name: string;
  kind: "game" | "mobile" | "app";
  glyph: string;
  colors: [string, string];
  categories: string[];
  popular?: boolean;
  fresh?: boolean;
  top?: boolean;
  platforms: string[];
  region?: string;
  unit?: string;
  quantities?: string[];
};

export const CATEGORIES: Category[] = [
  { slug: "donate", name: "Донат", iconName: "tag" },
  { slug: "subscriptions", name: "Подписки", iconName: "card" },
  { slug: "accounts", name: "Аккаунты", iconName: "user" },
  { slug: "top-up", name: "Пополнение баланса", iconName: "wallet" },
  { slug: "items", name: "Предметы", iconName: "star" },
  { slug: "keys", name: "Ключи", iconName: "lock" },
  { slug: "services", name: "Услуги", iconName: "bolt" },
  { slug: "other", name: "Другое", iconName: "grid" },
  { slug: "coins", name: "Игровая валюта", iconName: "token" },
  { slug: "game-accounts", name: "Аккаунты с играми", iconName: "cards" },
  { slug: "skins", name: "Скины", iconName: "fire" },
  { slug: "boost", name: "Буст", iconName: "trophy" },
  { slug: "games", name: "Игры", iconName: "grid" },
  { slug: "media", name: "Медиа", iconName: "eye" },
  { slug: "rent", name: "Аренда", iconName: "clock" },
  { slug: "mods", name: "Моды", iconName: "settings" },
  { slug: "coaching", name: "Обучение", iconName: "edit" },
  { slug: "design", name: "Дизайн", iconName: "edit" },
  { slug: "pass", name: "Боевой пропуск", iconName: "trophy" },
  { slug: "gifts", name: "Подарки", iconName: "gift" },
];

export const CATEGORY_NAMES: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c.name])
);

/** Винительный падеж — для фраз вида «Как купить … для Fortnite». */
export const CATEGORY_ACCUSATIVE: Record<string, string> = {
  donate: "донат",
  subscriptions: "подписку",
  accounts: "аккаунт",
  "top-up": "пополнение баланса",
  items: "предмет",
  keys: "ключ",
  services: "услугу",
  other: "товар",
  coins: "игровую валюту",
  "game-accounts": "аккаунт с играми",
  skins: "скин",
  boost: "буст",
  games: "игру",
  media: "медиа",
  rent: "аренду аккаунта",
  mods: "мод",
  coaching: "обучение",
  design: "дизайн",
  pass: "боевой пропуск",
  gifts: "подарок",
};

export const APPS: AppItem[] = [
  { slug: "roblox", name: "Roblox", kind: "game", glyph: "◧", colors: ["#111318", "#3a3f4b"], categories: ["coins", "accounts", "items", "other"], popular: true, top: true, platforms: ["PC", "Mobile", "Xbox"], unit: "Robux" },
  { slug: "fortnite", name: "Fortnite", kind: "game", glyph: "F", colors: ["#5b21d6", "#8b5cf6"], categories: ["coins", "accounts", "items", "pass"], popular: true, top: true, platforms: ["PC", "Xbox", "PS"], unit: "В-баксов" },
  { slug: "brawl-stars", name: "Brawl Stars", kind: "mobile", glyph: "☠", colors: ["#1f2937", "#f59e0b"], categories: ["donate", "accounts", "boost"], popular: true, top: true, platforms: ["Mobile"], unit: "гемов" },
  { slug: "clash-royale", name: "Clash Royale", kind: "mobile", glyph: "♛", colors: ["#1d4ed8", "#38bdf8"], categories: ["donate", "accounts", "boost"], popular: true, platforms: ["Mobile"], unit: "гемов" },
  { slug: "clash-of-clans", name: "Clash of Clans", kind: "mobile", glyph: "⚔", colors: ["#b45309", "#f97316"], categories: ["donate", "accounts", "boost"], platforms: ["Mobile"], unit: "гемов" },
  { slug: "standoff-2", name: "Standoff 2", kind: "mobile", glyph: "S2", colors: ["#111827", "#f43f5e"], categories: ["coins", "skins", "accounts"], popular: true, platforms: ["Mobile"], unit: "голды" },
  { slug: "pubg-mobile", name: "PUBG Mobile", kind: "mobile", glyph: "UC", colors: ["#b45309", "#fbbf24"], categories: ["coins", "accounts", "boost"], popular: true, top: true, platforms: ["Mobile"], unit: "UC" },
  { slug: "genshin-impact", name: "Genshin Impact", kind: "game", glyph: "G", colors: ["#0ea5e9", "#a78bfa"], categories: ["coins", "accounts", "services"], popular: true, platforms: ["PC", "Mobile", "PS"], unit: "Кристаллов" },
  { slug: "valorant", name: "Valorant", kind: "game", glyph: "V", colors: ["#ff4655", "#111827"], categories: ["coins", "accounts", "boost"], popular: true, top: true, platforms: ["PC"], unit: "VP" },
  { slug: "cs2", name: "Counter-Strike 2", kind: "game", glyph: "CS", colors: ["#0b1220", "#f59e0b"], categories: ["skins", "items", "accounts"], popular: true, platforms: ["PC"], unit: "скин" },
  { slug: "dota-2", name: "Dota 2", kind: "game", glyph: "D", colors: ["#7f1d1d", "#ef4444"], categories: ["items", "accounts", "boost", "rent"], popular: true, top: true, platforms: ["PC"], unit: "предмет" },
  { slug: "minecraft", name: "Minecraft", kind: "game", glyph: "▩", colors: ["#166534", "#4ade80"], categories: ["accounts", "keys", "services"], popular: true, platforms: ["PC"], unit: "аккаунт" },
  { slug: "gta-5-online", name: "GTA 5 Online", kind: "game", glyph: "GTA", colors: ["#052e16", "#16a34a"], categories: ["coins", "accounts", "boost"], popular: true, platforms: ["PC", "PS", "Xbox"], unit: "GTA$" },
  { slug: "gta-6", name: "GTA 6", kind: "game", glyph: "VI", colors: ["#111827", "#f472b6"], categories: ["keys", "accounts"], fresh: true, platforms: ["PS5", "Xbox"], unit: "ключ" },
  { slug: "steam", name: "Steam", kind: "app", glyph: "⚙", colors: ["#0f172a", "#1e3a8a"], categories: ["top-up", "keys", "accounts"], popular: true, platforms: ["PC"], unit: "₽ на Steam" },
  { slug: "telegram", name: "Telegram", kind: "app", glyph: "➤", colors: ["#0ea5e9", "#38bdf8"], categories: ["top-up", "items", "other", "subscriptions"], popular: true, top: true, platforms: ["All"], unit: "звёзд" },
  { slug: "apple", name: "Apple", kind: "app", glyph: "", colors: ["#1f2937", "#6b7280"], categories: ["top-up", "subscriptions"], popular: true, platforms: ["All"], unit: "подарочная карта" },
  { slug: "playstation", name: "PlayStation", kind: "app", glyph: "PS", colors: ["#1d4ed8", "#3b82f6"], categories: ["top-up", "subscriptions", "games"], popular: true, platforms: ["PS"], unit: "₽ в кошелёк" },
  { slug: "xbox", name: "Xbox", kind: "app", glyph: "X", colors: ["#14532d", "#22c55e"], categories: ["top-up", "subscriptions", "games"], platforms: ["Xbox"], unit: "₽ в кошелёк" },
  { slug: "nintendo", name: "Nintendo", kind: "app", glyph: "N", colors: ["#e11d48", "#fb7185"], categories: ["top-up", "games"], platforms: ["Switch"], unit: "подарочная карта" },
  { slug: "tiktok", name: "TikTok", kind: "app", glyph: "♪", colors: ["#111827", "#22d3ee"], categories: ["coins", "accounts", "services"], popular: true, platforms: ["All"], unit: "просмотров" },
  { slug: "discord", name: "Discord", kind: "app", glyph: "◕", colors: ["#4f46e5", "#818cf8"], categories: ["subscriptions", "services"], platforms: ["All"], unit: "Nitro" },
  { slug: "spotify", name: "Spotify", kind: "app", glyph: "♫", colors: ["#15803d", "#4ade80"], categories: ["subscriptions", "accounts"], platforms: ["All"], unit: "мес. подписки" },
  { slug: "youtube", name: "YouTube", kind: "app", glyph: "▶", colors: ["#b91c1c", "#ef4444"], categories: ["subscriptions", "services"], platforms: ["All"], unit: "просмотров" },
  { slug: "chatgpt", name: "ЧатГПТ", kind: "app", glyph: "◎", colors: ["#0f766e", "#2dd4bf"], categories: ["subscriptions", "accounts"], popular: true, top: true, platforms: ["All"], unit: "мес. Plus" },
  { slug: "claude", name: "Claude", kind: "app", glyph: "✳", colors: ["#c2410c", "#fb923c"], categories: ["subscriptions", "accounts"], popular: true, platforms: ["All"], unit: "мес. Pro" },
  { slug: "gemini", name: "Gemini (Nano Banana)", kind: "app", glyph: "✦", colors: ["#1d4ed8", "#60a5fa"], categories: ["subscriptions", "accounts"], platforms: ["All"], unit: "мес. Pro" },
  { slug: "grok", name: "Grok", kind: "app", glyph: "✕", colors: ["#111827", "#64748b"], categories: ["subscriptions"], platforms: ["All"], unit: "мес. SuperGrok" },
  { slug: "neyroseti", name: "Нейросети", kind: "app", glyph: "NN", colors: ["#6d28d9", "#a78bfa"], categories: ["subscriptions", "accounts"], platforms: ["All"], unit: "мес. подписки" },
  { slug: "microsoft-office", name: "Microsoft Office", kind: "app", glyph: "O", colors: ["#c2410c", "#f97316"], categories: ["keys", "accounts"], platforms: ["PC"], unit: "ключ Office" },
  { slug: "ea-sports-fc-mobile", name: "EA SPORTS FC Mobile", kind: "mobile", glyph: "FC", colors: ["#1e3a8a", "#3b82f6"], categories: ["coins", "accounts", "boost"], platforms: ["Mobile"], unit: "FC Points" },
  { slug: "efootball", name: "eFootball", kind: "mobile", glyph: "⚽", colors: ["#164e63", "#22d3ee"], categories: ["coins", "accounts"], platforms: ["Mobile", "PC"], unit: "монет" },
  { slug: "free-fire", name: "Free Fire", kind: "mobile", glyph: "FF", colors: ["#b45309", "#facc15"], categories: ["coins", "accounts", "boost"], platforms: ["Mobile"], unit: "алмазов" },
  { slug: "mobile-legends", name: "Mobile Legends", kind: "mobile", glyph: "ML", colors: ["#1e40af", "#60a5fa"], categories: ["coins", "accounts", "boost"], platforms: ["Mobile"], unit: "алмазов" },
  { slug: "call-of-duty-mobile", name: "Call of Duty: Mobile", kind: "mobile", glyph: "COD", colors: ["#111827", "#4b5563"], categories: ["coins", "accounts"], platforms: ["Mobile"], unit: "CP" },
  { slug: "arena-breakout", name: "Arena Breakout", kind: "mobile", glyph: "AB", colors: ["#365314", "#84cc16"], categories: ["coins", "items", "accounts"], platforms: ["Mobile"], unit: "Koens" },
  { slug: "mortal-kombat-mobile", name: "Mortal Kombat Mobile", kind: "mobile", glyph: "MK", colors: ["#7f1d1d", "#f59e0b"], categories: ["accounts", "coins"], platforms: ["Mobile"], unit: "души" },
  { slug: "ox-island", name: "OX: Island", kind: "mobile", glyph: "OX", colors: ["#0f766e", "#5eead4"], categories: ["donate", "accounts"], platforms: ["Mobile"], unit: "монет" },
  { slug: "tanki-pc", name: "Танки ПК", kind: "game", glyph: "TK", colors: ["#1c1917", "#a8a29e"], categories: ["coins", "items", "accounts"], platforms: ["PC"], unit: "золота" },
  { slug: "world-of-tanks-mobile", name: "World of Tanks", kind: "game", glyph: "WT", colors: ["#292524", "#f59e0b"], categories: ["coins", "accounts", "boost"], platforms: ["PC", "Mobile"], unit: "золота" },
  { slug: "overwatch", name: "Overwatch", kind: "game", glyph: "OW", colors: ["#c2410c", "#fde047"], categories: ["coins", "accounts"], platforms: ["PC", "PS", "Xbox"], unit: "монет" },
  { slug: "scraft", name: "SCraft", kind: "game", glyph: "SC", colors: ["#166534", "#22c55e"], categories: ["coins", "accounts"], platforms: ["PC"], unit: "рублей" },
  { slug: "rust", name: "Rust", kind: "game", glyph: "R", colors: ["#7f1d1d", "#ef4444"], categories: ["accounts", "skins", "items"], platforms: ["PC"], unit: "скин" },
  { slug: "escape-from-tarkov", name: "Escape from Tarkov", kind: "game", glyph: "EFT", colors: ["#3f3f46", "#a1a1aa"], categories: ["items", "accounts", "boost"], platforms: ["PC"], unit: "предмет" },
  { slug: "warframe", name: "Warframe", kind: "game", glyph: "W", colors: ["#0f172a", "#22d3ee"], categories: ["coins", "accounts"], platforms: ["PC", "PS"], unit: "платины" },
  { slug: "hearthstone", name: "Hearthstone", kind: "game", glyph: "H", colors: ["#713f12", "#fbbf24"], categories: ["coins", "accounts"], platforms: ["PC", "Mobile"], unit: "паков" },
  { slug: "world-of-warcraft", name: "World of Warcraft", kind: "game", glyph: "WOW", colors: ["#292524", "#f59e0b"], categories: ["subscriptions", "accounts"], platforms: ["PC"], unit: "мес. подписки" },
  { slug: "diablo-4", name: "Diablo 4", kind: "game", glyph: "D4", colors: ["#450a0a", "#dc2626"], categories: ["items", "accounts"], platforms: ["PC", "PS"], unit: "предмет" },
  { slug: "zenless-zone-zero", name: "Zenless Zone Zero", kind: "game", glyph: "ZZ", colors: ["#1e1b4b", "#818cf8"], categories: ["coins", "accounts"], platforms: ["PC", "Mobile"], unit: "Полихромов" },
  { slug: "shahmaty", name: "Шахматы", kind: "app", glyph: "♜", colors: ["#292524", "#78716c"], categories: ["subscriptions", "coaching"], platforms: ["All"], unit: "мес. подписки" },
  { slug: "roblox-studio", name: "Другие приложения", kind: "app", glyph: "…", colors: ["#1d4ed8", "#60a5fa"], categories: ["other"], platforms: ["All"], unit: "услуга" },
  { slug: "my-singing-monsters", name: "My Singing Monsters", kind: "mobile", glyph: "♪", colors: ["#0369a1", "#38bdf8"], categories: ["donate", "accounts"], platforms: ["Mobile"], unit: "алмазов" },
  { slug: "stumble-guys", name: "Stumble Guys", kind: "mobile", glyph: "SG", colors: ["#a21caf", "#e879f9"], categories: ["coins", "accounts"], platforms: ["Mobile"], unit: "гемов" },
  { slug: "blockman-go", name: "Blockman GO", kind: "mobile", glyph: "BG", colors: ["#ca8a04", "#fde047"], categories: ["coins", "accounts"], platforms: ["Mobile"], unit: "монет" },
  { slug: "plants-vs-zombies", name: "Plants vs Zombies", kind: "mobile", glyph: "PZ", colors: ["#166534", "#65a30d"], categories: ["accounts", "coins"], platforms: ["Mobile"], unit: "монет" },
  { slug: "grand-mobile", name: "Grand Mobile", kind: "mobile", glyph: "GM", colors: ["#312e81", "#6366f1"], categories: ["coins", "accounts"], platforms: ["Mobile"], unit: "монет" },
  { slug: "lost-light", name: "Lost Light", kind: "mobile", glyph: "LL", colors: ["#14532d", "#4ade80"], categories: ["items", "coins"], platforms: ["Mobile"], unit: "монет" },
  { slug: "matreshka-rp", name: "Матрешка RP", kind: "mobile", glyph: "МР", colors: ["#86198f", "#e879f9"], categories: ["coins", "accounts"], platforms: ["Mobile"], unit: "монет" },
  { slug: "valorant-mobile", name: "Valorant Mobile", kind: "mobile", glyph: "VM", colors: ["#9f1239", "#fb7185"], categories: ["accounts", "coins"], platforms: ["Mobile"], unit: "VP" },
  { slug: "google-play", name: "Google Play", kind: "app", glyph: "▷", colors: ["#065f46", "#34d399"], categories: ["top-up", "accounts"], platforms: ["All"], unit: "₽ баланса" },
  { slug: "app-store", name: "App Store", kind: "app", glyph: "", colors: ["#0284c7", "#38bdf8"], categories: ["top-up"], platforms: ["All"], unit: "₽ баланса" },
  { slug: "br-chips", name: "BR", kind: "app", glyph: "BR", colors: ["#c2410c", "#fb923c"], categories: ["coins"], platforms: ["Mobile"], unit: "чипов" },
];

export const APP_BY_SLUG: Record<string, AppItem> = Object.fromEntries(
  APPS.map((a) => [a.slug, a])
);

export type Seller = {
  slug: string;
  name: string;
  rating: number;
  reviews: number;
  sales: number;
  since: string;
  online: boolean;
  auto: boolean;
  verified: boolean;
  badge?: string;
  color: [string, string];
  glyph: string;
  description: string;
};

export const SELLERS: Seller[] = [
  { slug: "akenolin", name: "akenolin", rating: 5.0, reviews: 1831, sales: 24180, since: "2023", online: true, auto: true, verified: true, badge: "Надёжный продавец", color: ["#2563eb", "#60a5fa"], glyph: "A", description: "Автовыдача 24/7, официальные В-баксы и пропуска. Работаем без выходных." },
  { slug: "pixelstore", name: "PixelStore", rating: 4.9, reviews: 12445, sales: 98120, since: "2021", online: true, auto: true, verified: true, badge: "Топ продавец", color: ["#7c3aed", "#c084fc"], glyph: "P", description: "Крупнейший магазин робуксов и игровой валюты с 2021 года." },
  { slug: "gamekeys", name: "GameKeys", rating: 4.9, reviews: 6120, sales: 42033, since: "2022", online: true, auto: true, verified: true, badge: "Быстрая выдача", color: ["#0d9488", "#2dd4bf"], glyph: "G", description: "Лицензионные ключи Steam, Epic и Xbox. Выдаём мгновенно." },
  { slug: "yukivash", name: "yuqivashalawa", rating: 4.8, reviews: 3208, sales: 21904, since: "2023", online: false, auto: false, verified: true, color: ["#ea580c", "#fdba74"], glyph: "Y", description: "Ручная выдача доната и пропусков Fortnite, Brawl Stars, Standoff 2." },
  { slug: "darkmarket", name: "DarkMarket", rating: 4.7, reviews: 954, sales: 8321, since: "2024", online: true, auto: true, verified: false, color: ["#1e293b", "#64748b"], glyph: "D", description: "Скины CS2, аккаунты и буст рейтинга по лучшим ценам." },
  { slug: "lootbox", name: "LootBox", rating: 4.9, reviews: 5122, sales: 36100, since: "2022", online: true, auto: true, verified: true, badge: "Проверенный", color: ["#be185d", "#f472b6"], glyph: "L", description: "Подарочные карты Apple, PlayStation, Steam с ручной проверкой." },
  { slug: "gamerzone", name: "GamerZone", rating: 4.8, reviews: 2211, sales: 15007, since: "2023", online: true, auto: false, verified: true, color: ["#4338ca", "#818cf8"], glyph: "Z", description: "Аккаунты Genshin Impact, Zenless Zone Zero и Honkai с гарантией." },
  { slug: "freemoney", name: "FreeMoney", rating: 4.5, reviews: 487, sales: 3012, since: "2025", online: false, auto: false, verified: false, color: ["#15803d", "#4ade80"], glyph: "F", description: "Недорогие ключи и скрипты, поддержка 24/7." },
  { slug: "neonshop", name: "NeonShop", rating: 5.0, reviews: 742, sales: 6210, since: "2024", online: true, auto: true, verified: true, badge: "Новый", color: ["#0891b2", "#22d3ee"], glyph: "N", description: "Подписки ChatGPT, Claude, Spotify и Discord Nitro без пароля." },
  { slug: "streamhouse", name: "StreamHouse", rating: 4.8, reviews: 1841, sales: 11770, since: "2021", online: true, auto: false, verified: true, color: ["#a16207", "#facc15"], glyph: "S", description: "Продвижение TikTok, YouTube, Telegram и накрутка подписчиков." },
  { slug: "twinks", name: "Twinks", rating: 4.6, reviews: 311, sales: 2410, since: "2025", online: true, auto: false, verified: false, color: ["#4b5563", "#9ca3af"], glyph: "T", description: "Буст красивого ника, прокачка аккаунтов, наставничество." },
  { slug: "coachpro", name: "CoachPro", rating: 4.9, reviews: 208, sales: 1188, since: "2024", online: true, auto: false, verified: true, color: ["#9333ea", "#d8b4fe"], glyph: "C", description: "Обучение Valorant и CS2 от игроков Divine и Immortal." },
];

export const SELLER_BY_SLUG: Record<string, Seller> = Object.fromEntries(
  SELLERS.map((s) => [s.slug, s])
);

export type Review = {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  sellerSlug: string;
};

const REVIEW_AUTHORS = ["Denisggn", "Dukey", "yuqivashalawa", "VibeExplore", "Elka228u", "Kirill_2005", "Smesharik", "MadMax", "vanya_kms", "AlexPro", "n1ghtwolf", "Sonya_R", "TimkaGamer", "ZloyPing", "Nikitos"];
const REVIEW_TEXTS = [
  "Мне очень понравилось, всё пришло моментально",
  "Лучший магазин на площадке",
  "Очень быстро спасибо",
  "Как всегда быстро за 2 минуты",
  "Продавец очень вежливый, помог с активацией",
  "Всё пришло, рекомендую",
  "Дешевле не находил, всё работает",
  "Заказ выполнили за 5 минут, всё чётко",
  "Пришло моментально после оплаты, спасибо!",
  "Отличный продавец, буду брать ещё",
  "Помог решить проблему с регионом, огромное спасибо",
  "Всё честно, без обмана",
  "Взял уже третий раз, всегда всё ок",
  "Быстро и аккуратно, продавцу респект",
];

export type Listing = {
  id: string;
  slug: string;
  title: string;
  appSlug: string;
  appName: string;
  categorySlug: string;
  categoryName: string;
  sellerSlug: string;
  price: number;
  oldPrice?: number;
  discount: number;
  reviews: number;
  rating: number;
  delivery: "auto" | "manual";
  platform: string;
  region: string;
  quantity: number;
  description: string;
  attributes: { label: string; value: string }[];
  createdAt: number;
  popularity: number;
  imageSeed: number;
};

// Deterministic hash → [0,1)
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}
function pick<T>(arr: T[], seed: number): T {
  return arr[Math.floor(seed * arr.length) % arr.length];
}
function roundPrice(n: number): number {
  if (n < 100) return Math.max(9, Math.round(n / 5) * 5 - 1);
  if (n < 1000) return Math.round(n / 10) * 10 - 1;
  return Math.round(n / 100) * 100 - 1;
}

const TITLES: Record<string, string[]> = {
  coins: ["{n} {u} | АВТОВЫДАЧА 24/7", "Пополнение {n} {u} | Любой регион", "⭐ {n} {u} | Мгновенная выдача без входа", "{n} {u} по лучшей цене 💎", "Пакет {n} {u} | Автовыдача за 1 минуту", "💚 {n} {u} 🔥 ФИНАЛЬНАЯ РАСПРОДАЖА ⚡"],
  donate: ["Донат {n} {u} | Без входа в аккаунт", "Пополнение {n} {u} 🔥 Быстрая выдача", "⭐ {n} {u} по низкой цене | 24/7", "Пакет {n} {u} + бонус", "{n} {u} | Официальное пополнение", "🟡 {n} {u} | БЕЗ ПАРОЛЯ | ЛЮБОЙ РЕГИОН"],
  accounts: ["Аккаунт {n} | Полный доступ", "Аккаунт {app} {n}", "Аккаунт {n} | Смена почты и пароля", "⭐ Аккаунт {n} с редкими скинами", "Прокачанный аккаунт {n} | Гарантия 30 дней"],
  items: ["{n} | Передача в подарок", "Скин «{n}» | Быстрая отправка", "{n} — редкий предмет", "Подарок: {n} на ваш аккаунт", "{n} | Трейд без бана"],
  keys: ["Ключ активации {app} | Global", "Лицензия {app} | {n}", "Ключ {app} STEAM ✅", "{app} | Ключ для активации", "Официальный ключ {app} + инструкция"],
  subscriptions: ["Подписка {app} {n} | Без пароля", "{app} {n} | Автовыдача", "⭐ {app} {n} | Официально", "Подписка {app} {n} на ваш аккаунт", "{app} {n} | Выгодно"],
  "top-up": ["Пополнение {app} на {n} | Статус мгновенно", "Зачисление {n} по логину", "Автопополнение {n} 🔥", "Баланс {app} {n} | Комиссия 0%", "Пополнение {n} любой регион"],
  services: ["{n} | Быстро и качественно", "{n} под ключ", "{n} | Опыт 5+ лет", "{n} | Гарантия результата", "Персональная услуга: {n}"],
  boost: ["Буст до {n} | Топ-игроки", "Прокачка до {n} за 24 часа", "Буст ранга {n} | Без бана", "Вывод в {n} — быстрый результат", "Услуга буста: до {n}"],
  skins: ["Скин {n} | Трейд готов", "Редкий скин {n} 💎", "{n} | Отправка в течение 5 минут", "Скин {n} с наклейкой", "{n} — красивое оружие"],
  games: ["Игра {n} | Ключ + инструкция", "{n} на аккаунт | Steam", "Лицензия {n} | Навсегда", "{n} —Global ключ", "Подарок {n} в Steam"],
  other: ["{n} | Под ключ", "Услуга {n} с гарантией", "{n} — быстро и надёжно", "Помощь с {n}", "{n} по вашим требованиям"],
  media: ["{n} | Продвижение", "Накрутка {n} | Без списаний", "{n} — результат за сутки", "Оформление {n}", "{n} | Живые подписчики"],
  rent: ["Аренда {n} | На 5 часов", "{n} в аренду на сутки", "Аренда аккаунта: {n}", "{n} — аренда по часам", "Прокат {n} | Онлайн"],
  mods: ["Мод {n} | Установка в подарок", "Сборка модов {n}", "{n} — моды к игре", "Модификация {n} | Актуальная версия", "{n} + инструкция по установке"],
  coaching: ["Обучение {n} | 1 час", "Тренировка с тренером: {n}", "{n} — разбор игры", "Коучинг {n} | Онлайн", "{n}: персональный урок"],
  design: ["Дизайн {n} | Баннер + аватар", "Оформление {n} под ключ", "{n} — уникальный дизайн", "Графика для {n}", "Баннер {n} за 24 часа"],
  pass: ["Боевой пропуск {app} | {n}", "Сезонный пропуск {n} 🔥", "⭐ {n} | Выдача за минуту", "{app} {n} без пароля", "Пропуск {n} + бонусы"],
  gifts: ["Подарок {n} | Прямая отправка", "{n} в подарок другу", "🎁 {n} по лучшей цене", "{app} {n} | Отправка за 5 минут", "Набор {n}"],
};

const QUANTITIES: Record<string, string[]> = {
  coins: ["500", "800", "1 000", "1 600", "2 400", "3 200", "5 000", "12 500"],
  donate: ["100", "250", "500", "1 000", "2 500", "5 000"],
  accounts: ["10 уровня", "20 уровня", "Premium", "Max", "Pro", "Business"],
  items: ["Легендарный скин", "Эпический предмет", "Набор косметики", "Коллекционный предмет", "Арканный скин"],
  keys: ["Steam", "Epic Games", "Xbox", "PlayStation", "GOG"],
  subscriptions: ["1 месяц", "3 месяца", "6 месяцев", "12 месяцев", "Plus", "Pro"],
  "top-up": ["500 ₽", "1 000 ₽", "2 000 ₽", "5 000 ₽", "10 000 ₽", "20 $"],
  services: ["Настройка аккаунта", "Перенос прогресса", "Разбан профиля", "Привязка региона", "Оформление профиля"],
  boost: ["Gold", "Platinum", "Diamond", "Immortal", "Top-500"],
  skins: ["AK-47 Redline", "AWP Dragon Lore", "Karambit Fade", "Butterfly Knife", "M4A4 Howl"],
  games: ["GTA 5", "Cyberpunk 2077", "Red Dead 2", "Elden Ring", "EA FC 27"],
  other: ["-", "эксклюзив", "премиум"],
  media: ["1 000 подписчиков", "10 000 просмотров", "5 000 лайков", "100 000 показов"],
  rent: ["5 часов", "12 часов", "24 часа", "3 дня", "7 дней"],
  mods: ["сборка на выживание", "реалистичная графика", "модпак 100+", "шутеры и оружие"],
  coaching: ["1 час", "2 часа", "5 занятий", "VIP-курс"],
  design: ["логотип", "баннер", "аватар", "оформление канала"],
  pass: ["обычный", "премиум", "Diamond", "сезонный", "плюс 25 уровней"],
  gifts: ["Telegram Premium", "звёзды Telegram", "подарок в игре", "набор скинов"],
};


// Approximate market price per unit in RUB, used to keep generated prices plausible.
const UNIT_PRICE: Record<string, number> = {
  roblox: 0.55, fortnite: 0.82, "brawl-stars": 4.6, "clash-royale": 4.6, "clash-of-clans": 4.4,
  "standoff-2": 0.12, "pubg-mobile": 1.15, "genshin-impact": 1.9, valorant: 0.55, "gta-5-online": 0.045,
  telegram: 0.055, steam: 1.03, playstation: 1.1, xbox: 1.1, apple: 1.2, tiktok: 0.03, youtube: 0.03,
  "free-fire": 0.09, "mobile-legends": 0.16, "call-of-duty-mobile": 0.12, "arena-breakout": 0.09,
  "mortal-kombat-mobile": 0.06, "ox-island": 0.5, "tanki-pc": 0.8, "world-of-tanks-mobile": 0.8,
  overwatch: 0.6, scraft: 1.03, warframe: 0.4, hearthstone: 0.9, "my-singing-monsters": 0.9,
  "stumble-guys": 0.6, "blockman-go": 0.2, "plants-vs-zombies": 0.5, "grand-mobile": 0.3,
  "lost-light": 0.2, "matreshka-rp": 0.3, "valorant-mobile": 0.55, "ea-sports-fc-mobile": 0.7,
  efootball: 0.15, "google-play": 1.05, "app-store": 1.1, "br-chips": 0.15, discord: 199,
  spotify: 169, chatgpt: 2299, claude: 1590, gemini: 890, grok: 990, neyroseti: 790,
  "microsoft-office": 1190, "world-of-warcraft": 1290, shahmaty: 399, "roblox-studio": 300,
  "zenless-zone-zero": 2.1, "diablo-4": 900, minecraft: 1490, "gta-6": 7990,
  "counter-strike-2": 900, "dota-2": 900, cs2: 900, rust: 1290, "escape-from-tarkov": 990,
  "warhammer-40-000-dawn-of-war-iv": 1990, "dead-by-daylight": 890, warface: 500,
};

const BASE_PRICE: Record<string, number> = {
  coins: 900, donate: 450, accounts: 1900, items: 1200, keys: 990, subscriptions: 1290,
  "top-up": 1050, services: 750, boost: 1450, skins: 2400, games: 1790, other: 500,
  media: 690, rent: 799, mods: 350, coaching: 890, design: 600, pass: 649, gifts: 700,
};

const DESCRIPTIONS = [
  "Оплата — и сразу получаете товар. Работаем 24/7 без выходных. Если возникнут вопросы — напишите в чат заказа, поможем в течение пары минут.",
  "Выдача автоматическая: после оплаты заказ обрабатывается роботом, обычно это занимает меньше минуты. Никаких паролей и лишних данных не требуется.",
  "Гарантия на товар 30 дней. Если что-то пойдёт не так — вернём деньги через безопасную сделку Playerok без споров и ожиданий.",
  "Проверенный продавец с сотнями положительных отзывов. Отправляем моментально, поддерживаем связь до полного подтверждения заказа.",
  "Инструкция по активации идёт в комплекте. Для получения нужен только ваш игровой ID или одноразовая ссылка — пароль от аккаунта не нужен.",
];

export const REGIONS = ["Любой регион", "Россия", "Казахстан", "Беларусь", "Турция", "Европа", "США", "Украина"];
export const PLATFORMS = ["PC", "Mobile", "PS", "Xbox", "Switch", "All"];

function makeListings(): Listing[] {
  const out: Listing[] = [];
  let counter = 0;
  for (const app of APPS) {
    const cats = app.categories;
    for (let c = 0; c < cats.length; c++) {
      const categorySlug = cats[c];
      // more listings for popular apps and coins categories
      const n = categorySlug === "coins" || categorySlug === "donate" ? 9 : 5;
      for (let i = 0; i < n; i++) {
        counter++;
        const key = `${app.slug}-${categorySlug}-${i}`;
        const r1 = hash(key + "a");
        const r2 = hash(key + "b");
        const r3 = hash(key + "c");
        const r4 = hash(key + "d");
        const r5 = hash(key + "e");
        const qtyList = QUANTITIES[categorySlug] ?? QUANTITIES.items;
        const qty = qtyList[Math.floor(r1 * qtyList.length)];
        const titleTpl = TITLES[categorySlug] ? pick(TITLES[categorySlug], r2) : "{n} | {app}";
        const priceBase = BASE_PRICE[categorySlug] ?? 900;
        const numericQty = Number(qty.replace(/[^0-9]/g, ""));
        const perUnit = UNIT_PRICE[app.slug] ?? 0.6;
        const qtyPriced = ["coins", "donate", "top-up", "pass", "gifts", "subscriptions"].includes(categorySlug);
        const price = qtyPriced && numericQty >= 50
          ? roundPrice(numericQty * perUnit * (0.82 + r3 * 0.36))
          : roundPrice(priceBase * (0.45 + r3 * 1.9));
        const hasDiscount = r4 > 0.28;
        const discountPct = hasDiscount ? Math.round(8 + r5 * 47) : 0;
        const oldPrice = hasDiscount ? Math.round((price / (1 - discountPct / 100)) / 10) * 10 - 1 : undefined;
        const seller = SELLERS[Math.floor(hash(key + "s") * SELLERS.length)];
        const reviewsCount = seller.reviews + Math.round(hash(key + "rv") * 2400);
        const rating = seller.rating;
        const rawTitle = titleTpl.replace("{n}", qty).replace("{app}", app.name).replace("{u}", app.unit ?? "единиц");
        const title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
        const platform = app.platforms.length ? app.platforms[Math.floor(hash(key + "p") * app.platforms.length)] : "All";
        const region = REGIONS[Math.floor(hash(key + "rg") * REGIONS.length)];
        const listing: Listing = {
          id: counter.toString().padStart(4, "0"),
          slug: `${key}-${slugify(app.name)}`,
          title,
          appSlug: app.slug,
          appName: app.name,
          categorySlug,
          categoryName: CATEGORY_NAMES[categorySlug] ?? categorySlug,
          sellerSlug: seller.slug,
          price,
          oldPrice: oldPrice && oldPrice > price ? oldPrice : undefined,
          discount: discountPct,
          reviews: reviewsCount,
          rating,
          delivery: seller.auto && hash(key + "d") > 0.25 ? "auto" : "manual",
          platform,
          region,
          quantity: 1 + Math.round(hash(key + "q") * 40),
          description: pick(DESCRIPTIONS, hash(key + "ds")),
          attributes: [
            { label: "Платформа", value: platform === "All" ? "Любая" : platform },
            { label: "Регион", value: region },
            { label: "Получение", value: seller.auto ? "Внутриигровой магазин" : "Донат со входом в аккаунт" },
            { label: "Срок выдачи", value: seller.auto ? "Мгновенно" : "до 30 минут" },
          ],
          createdAt: Math.floor(hash(key + "cr") * 1_700_000_000_000),
          popularity: Math.round(hash(key + "po") * 1000),
          imageSeed: Math.floor(r1 * 9999),
        };
        out.push(listing);
      }
    }
  }
  return out.sort((a, b) => b.popularity - a.popularity);
}

export const LISTINGS: Listing[] = makeListings();
export const LISTING_BY_SLUG: Record<string, Listing> = Object.fromEntries(
  LISTINGS.map((l) => [l.slug, l])
);

export function slugify(s: string): string {
  const map: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
  return s.toLowerCase().split("").map((ch) => map[ch] ?? ch).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

export function listingHref(l: Listing): string {
  return `/products/${l.slug}`;
}

export function appHref(app: AppItem): string {
  const mainCat = app.categories[0] ?? "other";
  return `/app/${app.slug}/${mainCat}`;
}

/** Русское склонение: plural(5, ["товар","товара","товаров"]) */
export function plural(n: number, forms: [string, string, string]): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

export function formatPrice(n: number): string {
  return n.toLocaleString("ru-RU").replace(/,/g, " ") + " ₽";
}
export function formatNumber(n: number): string {
  return n.toLocaleString("ru-RU");
}

/** Listing image: derived from app look + listing id, so every card differs. */
export function listingImageStyle(l: Listing): React.CSSProperties {
  const app = APP_BY_SLUG[l.appSlug];
  const colors = app?.colors ?? ["#1d4ed8", "#60a5fa"];
  const seed = (l.imageSeed % 360);
  return {
    background: `linear-gradient(${seed}deg, ${colors[0]} 0%, ${colors[1]} 55%, ${shade(colors[1], 18)} 100%)`,
  };
}
function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export function reviewsFor(sellerSlug: string, count = 12): Review[] {
  return Array.from({ length: count }).map((_, i) => {
    const k = `${sellerSlug}-r-${i}`;
    return {
      id: k,
      author: REVIEW_AUTHORS[Math.floor(hash(k) * REVIEW_AUTHORS.length)],
      rating: hash(k + "i") > 0.15 ? 5 : 4,
      text: REVIEW_TEXTS[Math.floor(hash(k + "t") * REVIEW_TEXTS.length)],
      date: ["Сегодня в 01:28", "Сегодня в 00:06", "Вчера в 23:59", "Вчера в 22:23", "Вчера в 21:40", "2 дня назад", "3 дня назад", "Вчера в 19:12"][Math.floor(hash(k + "d") * 8)],
      sellerSlug,
    };
  });
}

export function listingsForApp(appSlug: string, categorySlug?: string): Listing[] {
  return LISTINGS.filter((l) => l.appSlug === appSlug && (!categorySlug || l.categorySlug === categorySlug));
}

export function categoriesForApp(app: AppItem): { slug: string; name: string; count: number }[] {
  return app.categories.map((slug) => ({
    slug,
    name: CATEGORY_NAMES[slug] ?? slug,
    count: LISTINGS.filter((l) => l.appSlug === app.slug && l.categorySlug === slug).length,
  }));
}

export function totalListingsForApp(appSlug: string): number {
  return LISTINGS.filter((l) => l.appSlug === appSlug).length;
}

export const ABOUT_STATS = {
  listings: LISTINGS.length,
  sellers: SELLERS.length,
  apps: APPS.length,
  reviews: SELLERS.reduce((a, b) => a + b.reviews, 0),
};

export const NAV_LINKS = [
  { href: "/catalog?category=donate", label: "Донат", icon: "tag" },
  { href: "/catalog?category=subscriptions", label: "Подписки", icon: "cards" },
  { href: "/catalog?category=accounts", label: "Аккаунты", icon: "user" },
  { href: "/catalog?category=top-up", label: "Пополнение баланса", icon: "wallet" },
  { href: "/catalog?category=items", label: "Предметы", icon: "star" },
  { href: "/catalog?category=keys", label: "Ключи", icon: "lock" },
  { href: "/catalog?category=coins", label: "Игровая валюта", icon: "token" },
  { href: "/catalog?category=other", label: "Другое", icon: "grid" },
  { href: "/catalog?category=skins", label: "Скины", icon: "fire" },
  { href: "/catalog?category=services", label: "Услуги", icon: "shield" },
  { href: "/catalog?category=boost", label: "Буст", icon: "trophy" },
  { href: "/catalog?category=games", label: "Игры", icon: "grid" },
];

/* ----------------------- user-created listings (demo) ---------------------- */

/**
 * Магазин пользователя хранится в localStorage. Каталог статический (SSG), поэтому
 * объявления, созданные продавцом, «вшиваются» на клиенте через реестр оверрайдов:
 * компоненты читают `resolveListing(slug)`, а провайдер стора подставляет
 * пользовательские товары при монтировании.
 */
let CUSTOM_REGISTRY: Listing[] = [];

export function registerCustomListings(list: Listing[]) {
  CUSTOM_REGISTRY = list;
}

export function customListingToItem(input: {
  slug: string;
  title: string;
  appSlug: string;
  categorySlug: string;
  price: number;
  quantity: number;
  description: string;
  createdAt: number;
}): Listing {
  const app = APP_BY_SLUG[input.appSlug] ?? APPS[0];
  const category = CATEGORIES.find((c) => c.slug === input.categorySlug);
  return {
    id: input.slug,
    slug: input.slug,
    title: input.title,
    appSlug: app.slug,
    appName: app.name,
    categorySlug: category?.slug ?? "other",
    categoryName: category?.name ?? "Другое",
    sellerSlug: "you",
    price: input.price,
    discount: 0,
    reviews: 0,
    rating: 5,
    delivery: "manual",
    platform: app.platforms[0] ?? "PC",
    region: "Любой регион",
    quantity: input.quantity,
    description: input.description,
    attributes: [
      { label: "Количество", value: app.unit ?? "1 шт." },
      { label: "Регион", value: "Любой регион" },
      { label: "Выдача", value: "Вручную, до 30 минут" },
    ],
    createdAt: input.createdAt,
    popularity: 0,
    imageSeed: Math.abs(input.title.length * 37 + input.price) % 997,
  };
}

/** Все товары: статический каталог + пользовательские объявления. */
export function resolveListing(slug: string): Listing | undefined {
  return CUSTOM_REGISTRY.find((l) => l.slug === slug) ?? LISTING_BY_SLUG[slug];
}

export function allListings(): Listing[] {
  return CUSTOM_REGISTRY.length ? [...CUSTOM_REGISTRY, ...LISTINGS] : LISTINGS;
}

/** Оценка количества товаров по направлению (детерминированная, для витрин). */
export function listeningCount(appSlug: string): number {
  const n = appSlug.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return 120 + (n % 40) * 37;
}
