import { NextResponse, type NextRequest } from 'next/server';
import { assetBucket, checkRequest, clientIp, guardEnabled, SlidingWindow } from '@/lib/bot-guard';
import { isLocale, pickLocale } from '@/lib/i18n';

// one per server instance
const hits = new SlidingWindow();

function refuse(req: NextRequest) {
  if (!guardEnabled(process.env)) return null;
  const ip = clientIp(req.headers, process.env.TRUST_PROXY === 'true');
  const refusal = checkRequest(req.headers, new URL(req.url), ip, hits, Date.now());
  if (!refusal) return null;
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (refusal.status === 429) headers.set('Retry-After', String(refusal.retryAfter));
  return new NextResponse(refusal.status === 429 ? 'Too many requests' : 'Forbidden', { status: refusal.status, headers });
}

/**
 * Refuses scrapers and floods (lib/bot-guard) on everything the server computes, then redirects "/" and locale-less paths to a supported locale.
 * Only vi and en exist, anything else falls back to en.
 */
export function proxy(req: NextRequest) {
  const refused = refuse(req);
  if (refused) return refused;
  const { pathname, search } = req.nextUrl;
  if (assetBucket(pathname)) return NextResponse.next();
  const first = pathname.split('/')[1] ?? '';
  if (isLocale(first)) return NextResponse.next();
  const locale = pickLocale(req.headers.get('accept-language'));
  const target = req.nextUrl.clone();
  target.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  target.search = search;
  const res = NextResponse.redirect(target, 307);
  res.headers.set('Vary', 'Accept-Language');
  return res;
}

export const config = {
  matcher: [
    '/((?!api|admin|v1|og/|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)',
    '/og/:path*', '/og.png', '/sitemap.xml', '/:locale/latest/feed.xml', '/v1/:path*', '/admin-api/:path*',
  ],
};
