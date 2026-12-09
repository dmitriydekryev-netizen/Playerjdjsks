import { NextResponse, type NextRequest } from "next/server";

/**
 * Defense-in-depth против CSRF:
 *  • все не-GET запросы к /api/* должны приходить с того же origin
 *    (SameSite=Lax cookie + проверка Origin/Referer);
 *  • базовые security-заголовки для html-страниц дублируются здесь.
 */
const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const host = req.headers.get("host");
  if (!host) return false;
  const allowed = new Set<string>([`https://${host}`, `http://${host}`]);
  if (process.env.NEXT_PUBLIC_SITE_URL) allowed.add(process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""));
  if (origin) return allowed.has(origin.replace(/\/$/, ""));
  if (referer) {
    try {
      const u = new URL(referer);
      return allowed.has(`${u.protocol}//${u.host}`);
    } catch {
      return false;
    }
  }
  // Нет ни Origin, ни Referer — серверные вызовы и вебхуки проверяют свой секрет.
  return true;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/") && !SAFE.has(req.method)) {
    // вебхуки платёжных систем аутентифицируются секретом, а не cookie
    const isWebhook = pathname.startsWith("/api/payments/webhook");
    if (!isWebhook && !sameOrigin(req)) {
      return NextResponse.json({ ok: false, error: "Запрос отклонён: чужой origin (CSRF)" }, { status: 403 });
    }
  }

  const res = NextResponse.next();
  if (pathname.startsWith("/admin")) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export const config = {
  matcher: ["/api/:path*", "/admin/:path*"],
};
