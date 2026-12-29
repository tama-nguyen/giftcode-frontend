import { NextResponse, type NextRequest } from 'next/server';
import { assetBucket, checkRequest, clientIp, guardEnabled, SlidingWindow } from '@/lib/bot-guard';
import { verifyCrawler } from '@/lib/crawler-ranges';
import { isLocale } from '@/lib/i18n';
import { chooseLocale, LOCALE_COOKIE } from '@/lib/locale-choice';

// one per server instance
const hits = new SlidingWindow();

function refuse(req: NextRequest) {
  if (!guardEnabled(process.env)) return null;
  const ip = clientIp(req.headers, process.env.TRUST_PROXY === 'true');
  const refusal = checkRequest(req.headers, new URL(req.url), ip, hits, Date.now(), verifyCrawler);
  if (!refusal) return null;
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (refusal.status === 429) headers.set('Retry-After', String(refusal.retryAfter));
  return new NextResponse(refusal.status === 429 ? 'Too many requests' : 'Forbidden', { status: refusal.status, headers });
}

/**
 * Refuses scrapers and floods (lib/bot-guard) on everything the server computes, then redirects "/" and locale-less paths to a supported locale.
 * The language follows lib/locale-choice: the visitor's own choice, then their country, then the browser.
 */
export function proxy(req: NextRequest) {
  const refused = refuse(req);
  if (refused) return refused;
  const { pathname, search } = req.nextUrl;
  if (assetBucket(pathname)) return NextResponse.next();
  const first = pathname.split('/')[1] ?? '';
  if (isLocale(first)) return NextResponse.next();
  const locale = chooseLocale({
    saved: req.cookies.get(LOCALE_COOKIE)?.value,
    country: req.headers.get('cf-ipcountry'),
    acceptLanguage: req.headers.get('accept-language'),
  });
  const target = req.nextUrl.clone();
  target.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  target.search = search;
  const res = NextResponse.redirect(target, 307);
  // differs per visitor (cookie, country, browser): no shared cache may keep it
  res.headers.set('Cache-Control', 'private, no-store');
  res.headers.set('Vary', 'Accept-Language, Cookie, CF-IPCountry');
  return res;
}

export const config = {
  matcher: [
    '/((?!api|admin|v1|og/|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)',
    '/og/:path*', '/og.png', '/sitemap.xml', '/:locale/latest/feed.xml', '/v1/:path*', '/admin-api/:path*',
  ],
};
