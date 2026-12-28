import { getLatest } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { rewardLines } from '@/features/site/code-row';
import { fill, isLocale, t } from '@/lib/i18n';
import { url } from '@/lib/seo';

export const revalidate = 300;
// rendered on first request, never at build (no API there); see the locale layout
export const generateStaticParams = () => [];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 of the newest codes in one language, for feed readers and bots that announce new codes. */
export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response('Not found', { status: 404 });
  const m = t(locale);
  const items = (await getLatest(locale)) ?? [];
  const { siteName } = await getSite(locale);
  const self = url(locale, '/latest/feed.xml');
  const entries = items.map((c) => {
    const link = url(locale, `/games/${c.gameSlug}/codes`);
    const rewards = rewardLines(c.rewards, locale).join(', ');
    const title = `${c.gameName}: ${c.code}${rewards ? ` (${rewards})` : ''}`;
    const body = [rewards && `${m.reward}: ${rewards}`, c.expiresAt && `${m.expires}: ${c.expiresAt.slice(0, 10)}`].filter(Boolean).join('. ');
    return `<item><title>${esc(title)}</title><link>${esc(link)}</link><guid isPermaLink="false">${esc(`${c.gameSlug}:${c.code}`)}</guid><pubDate>${new Date(c.publishedAt).toUTCString()}</pubDate><category>${esc(c.gameName)}</category>${body ? `<description>${esc(body)}</description>` : ''}</item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(fill(m.feedTitle, { site: siteName }))}</title><link>${esc(url(locale, '/latest'))}</link><description>${esc(m.latestSeoDesc)}</description><language>${locale}</language><atom:link href="${esc(self)}" rel="self" type="application/rss+xml"/>${items[0] ? `<lastBuildDate>${new Date(items[0].publishedAt).toUTCString()}</lastBuildDate>` : ''}${entries.join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
