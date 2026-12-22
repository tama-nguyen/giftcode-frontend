import { NextResponse, type NextRequest } from 'next/server';
import { isLocale, pickLocale } from '@/lib/i18n';

/** Redirects "/" and locale-less paths to a supported locale. Only vi and en exist, anything else falls back to en. */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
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
  matcher: ['/((?!api|admin|v1|og/|_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'],
};
