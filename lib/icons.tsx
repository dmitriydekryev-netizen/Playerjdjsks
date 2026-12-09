// Tiny SVG icon system: UI icons + real brand marks for games/apps.
// All icons are inline SVG so the build has zero image dependencies.
import { BRAND_ICONS } from "./brandIcons";

export type IconName =
  | "search"
  | "sun"
  | "moon"
  | "copy"
  | "paperclip"
  | "smile"
  | "more"
  | "heart"
  | "heart-filled"
  | "chat"
  | "user"
  | "tag"
  | "token"
  | "chevron-right"
  | "chevron-left"
  | "chevron-down"
  | "star"
  | "shield"
  | "refresh"
  | "bolt"
  | "clock"
  | "check"
  | "plus"
  | "minus"
  | "close"
  | "send"
  | "grid"
  | "fire"
  | "gift"
  | "cards"
  | "trophy"
  | "lock"
  | "arrow-right"
  | "arrow-left"
  | "filter"
  | "copy"
  | "eye"
  | "edit"
  | "trash"
  | "wallet"
  | "history"
  | "settings"
  | "logout"
  | "verified"
  | "bell"
  | "home"
  | "sort"
  | "search-plus"
  | "image"
  | "upload"
  | "report"
  | "dots"
  | "mail"
  | "phone"
  | "share"
  | "calendar"
  | "doc"
  | "ban"
  | "chevron-up"
  | "external"
  | "cart-plus"
  | "percent"
  | "sparkles"
  | "rubles";

const paths: Record<IconName, string> = {
  search:
    "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm0 0 5.5 5.5",
  heart:
    "M12 20.5s-7.5-4.6-9.3-9.2C1.2 7.7 3.5 4.5 6.9 4.5c2 0 3.5 1.1 5.1 3 1.6-1.9 3.1-3 5.1-3 3.4 0 5.7 3.2 4.2 6.8C19.5 15.9 12 20.5 12 20.5Z",
  "heart-filled":
    "M12 20.5s-7.5-4.6-9.3-9.2C1.2 7.7 3.5 4.5 6.9 4.5c2 0 3.5 1.1 5.1 3 1.6-1.9 3.1-3 5.1-3 3.4 0 5.7 3.2 4.2 6.8C19.5 15.9 12 20.5 12 20.5Z",
  chat:
    "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5v-7Z",
  user:
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8.5c0-3.6 3.6-6 8-6s8 2.4 8 6",
  tag:
    "M3 11.5V4.5A1.5 1.5 0 0 1 4.5 3h7L21 12.5 12.5 21 3 11.5Z",
  token:
    "M12 2.6 14.6 9l6.9.5-5.3 4.5 1.7 6.7L12 17l-5.9 3.7 1.7-6.7L2.5 9.5 9.4 9 12 2.6Z",
  "chevron-right": "M9 5l7 7-7 7",
  "chevron-left": "M15 5l-7 7 7 7",
  "chevron-down": "M5 9l7 7 7-7",
  star:
    "M12 3.2l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.6l6.1-.8L12 3.2Z",
  shield:
    "M12 3l7.5 2.7v5.6c0 4.6-3.1 8.1-7.5 9.7-4.4-1.6-7.5-5.1-7.5-9.7V5.7L12 3Z",
  refresh:
    "M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5",
  bolt: "M13 2 4.5 13.5H11l-1 8.5L19.5 10H13l0-8Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3.5 2",
  check: "M4.5 12.5l5 5 10-11",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  send: "M21 3 10.5 13.5M21 3l-6.5 18-4-8-8-4L21 3Z",
  grid: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z",
  fire:
    "M12 22c4 0 7-2.7 7-6.5 0-4.8-5.2-7-5.2-11.5C10.6 5.5 9 8.2 9 10.6c-1-.6-1.5-1.9-1.5-1.9C6 10.4 5 12.7 5 15.5 5 19.3 8 22 12 22Z",
  gift: "M3.5 9h17v4h-17V9Zm1.5 4v8h14v-8M12 9v12M12 9C9 9 7 6.6 7.8 4.9 8.7 3.1 12 3.6 12 9Zm0 0c3 0 5-2.4 4.2-4.1C15.3 3.1 12 3.6 12 9Z",
  cards: "M3 7.5h12.5v9H3v-9Zm3-3h13.5v6M3 13.5h12.5",
  trophy:
    "M7 4h10v5a5 5 0 0 1-10 0V4Zm0 2H4v1.5A2.5 2.5 0 0 0 6.5 10H7m10-4h3v1.5A2.5 2.5 0 0 1 17.5 10H17M12 14v4m-3.5 2.5h7",
  lock: "M6 10.5V8a6 6 0 0 1 12 0v2.5M4.5 10.5h15V21h-15V10.5Z",
  "arrow-right": "M4 12h15m-6-6 6 6-6 6",
  "arrow-left": "M20 12H5m6 6-6-6 6-6",
  filter: "M4 6h16M7 12h10M10 18h4",
  copy: "M9 9V4.5h10.5V15H15M4.5 9H15v10.5H4.5V9Z",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Zm9.5 2.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  edit: "M16.5 3.5 20.5 7.5 8 20H4v-4L16.5 3.5Z",
  trash: "M4.5 7h15M9 7V4h6v3m-8.5 0 1 14h9l1-14",
  wallet: "M3.5 7.5h17v12h-17v-12Zm0 0V5h12M16 13.5h2.5",
  history: "M3.5 12a8.5 8.5 0 1 0 2.7-6.2M3.5 4.5v5h5M12 8v4.5l3 2",
  settings:
    "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM19.4 15a7.7 7.7 0 0 0 .1-1 7.7 7.7 0 0 0-.1-1l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1l-.4-2.6h-4l-.4 2.6a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.7 7.7 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6Z",
  logout: "M9 21H4.5V3H9m5.5 4.5L20 12l-5.5 4.5M20 12H9",
  bell: "M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15L18 15.5ZM9.5 20a2.6 2.6 0 0 0 5 0",
  home: "M3.5 11 12 3.5 20.5 11v9.5h-6V15h-5v5.5h-6V11Z",
  sort: "M5 7h14M7 12h10M10 17h4",
  "search-plus": "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm0 0 5.5 5.5M10.5 7.5v6M7.5 10.5h6",
  sun: "M12 4.2v2.1M12 17.7v2.1M4.2 12h2.1M17.7 12h2.1M6.5 6.5l1.5 1.5M16 16l1.5 1.5M17.5 6.5 16 8M8 16l-1.5 1.5M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z",
  moon: "M20 14.6A8.2 8.2 0 0 1 9.4 4a8.5 8.5 0 1 0 10.6 10.6Z",
  paperclip: "M8.5 12.5 15 6a2.6 2.6 0 0 1 3.7 3.7l-7.4 7.4a4.3 4.3 0 0 1-6.1-6.1l8-8",
  smile: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM8.6 14.2a4.4 4.4 0 0 0 6.8 0M9.3 9.3v.8M14.7 9.3v.8",
  more: "M6 12h.01M12 12h.01M18 12h.01",
  image: "M4 5.5h16v13H4v-13Zm0 9.5 4.5-4.5 3.5 3.5 3-3 5 5M8.5 10a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z",
  upload: "M12 16V4m-4 4 4-4 4 4M4.5 16v3.5h15V16",
  report: "M12 3v10m0 4.5v.5M12 3l8.5 15.5H3.5L12 3Z",
  dots: "M12 6.5v.5m0 5v.5m0 5v.5",
  mail: "M3.5 6h17v12h-17V6Zm0 .5 8.5 7 8.5-7",
  phone: "M7 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2 17 17 0 0 1-15-15 2 2 0 0 1 2-2Z",
  share: "M12 16V4m-4 4 4-4 4 4M5 14v6h14v-6",
  calendar: "M4.5 6.5h15v14h-15v-14Zm0 4h15M8 3.5v4m8-4v4",
  doc: "M6 3.5h7l5 5v12H6v-17Zm7 0v5h5M9 13h6M9 17h4",
  ban: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-6.4-2.6 12.8-12.8",
  "chevron-up": "M5 15l7-7 7 7",
  external: "M14 4h6v6m0-6L11 13M9.5 5.5H4.5v14h14v-5",
  "cart-plus": "M3 4.5h2.5l2.2 10h10L20 7.5H6M9.5 20a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6Zm8 0a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6ZM17 9v4m-2-2h4",
  percent: "M6 18 18 6M7.5 9A1.5 1.5 0 1 0 7.5 6a1.5 1.5 0 0 0 0 3Zm9 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  sparkles: "M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8L12 3.5Zm6.5 10.5.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z",
  rubles: "M8 20V5h4.8a4.2 4.2 0 0 1 0 8.4H8m0 3h7",
  verified:
    "M12 2.5l2.4 1.8 3-.2 1 2.8 2.6 1.5-.8 2.9.8 2.9-2.6 1.5-1 2.8-3-.2L12 21.5l-2.4-1.8-3 .2-1-2.8L3 15.6l.8-2.9L3 9.8l2.6-1.5 1-2.8 3 .2L12 2.5Zm-2.8 11.6 2.3 2.3 4-4.4",
};

export function Icon({
  name,
  size = 20,
  className = "",
  strokeWidth = 1.8,
  filled = false,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  filled?: boolean;
}) {
  const isFilled = filled || name === "heart-filled" || name === "token" || name === "star" || name === "fire" || name === "bolt" || name === "gift" || name === "grid" || name === "cards";
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={isFilled && name !== "gift" ? 0 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} из 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id={`sg-${i}-${size}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={i <= Math.round(value) ? "#FFC33A" : "#E6EAEF"} />
              <stop offset="100%" stopColor={i <= Math.round(value) ? "#FFA800" : "#E6EAEF"} />
            </linearGradient>
          </defs>
          <path
            d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17l-5.7 3.2 1.2-6.3L2.8 9.5l6.4-.8L12 2.8Z"
            fill={`url(#sg-${i}-${size})`}
          />
        </svg>
      ))}
    </span>
  );
}

/** Glossy app-style icon tile generated from a glyph + gradient. */
export function BrandMark({
  slug,
  size = 64,
  className = "",
  color,
}: {
  slug: string;
  size?: number;
  className?: string;
  color?: string;
}) {
  const icon = BRAND_ICONS[slug];
  if (!icon) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      style={{ flex: "none" }}
      fill={color ?? "#fff"}
    >
      <path d={icon.path} />
    </svg>
  );
}

/** App / game avatar: brand gradient tile with the real logo on top. */
export function Logo({
  glyph,
  colors,
  size = 64,
  radius,
  className = "",
  slug,
  variant = "tile",
}: {
  glyph: string;
  colors: [string, string];
  size?: number;
  radius?: number;
  className?: string;
  /** App slug: when the brand mark is known the real logo is rendered instead of a letter. */
  slug?: string;
  /** "tile" = rounded gradient square, "plain" = bare logo without background. */
  variant?: "tile" | "plain";
}) {
  const icon = slug ? BRAND_ICONS[slug] : undefined;
  const id = `lg${(slug ?? glyph).replace(/[^a-zA-Z0-9]/g, "")}${colors[0].replace("#", "")}`;
  const r = radius ?? Math.round(size * 0.28);
  const fontSize = glyph.length > 2 ? size * 0.3 : glyph.length > 1 ? size * 0.36 : size * 0.46;

  if (variant === "plain" && icon) {
    return <BrandMark slug={slug!} size={size} className={className} color={colors[0]} />;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="64" height="64" rx={(r / size) * 64} fill={`url(#${id})`} />
      <rect x="0" y="0" width="64" height="64" rx={(r / size) * 64} fill={`url(#${id}s)`} />
      {icon ? (
        <g transform="translate(14 14) scale(1.5)">
          <path d={icon.path} fill="#fff" />
        </g>
      ) : (
        <text
          x="32"
          y="32"
          dy="0.36em"
          textAnchor="middle"
          fontSize={fontSize * (64 / size)}
          fontWeight="800"
          fontFamily="Inter, Manrope, Arial, sans-serif"
          fill="#fff"
          letterSpacing="-1"
        >
          {glyph}
        </text>
      )}
    </svg>
  );
}
