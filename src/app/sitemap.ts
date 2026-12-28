import type { MetadataRoute } from 'next';
import { getAllGames, getSitemap } from '@/shared/api/public/catalog';
import { env } from '@/lib/env';
import { INFO_UPDATED } from '@/content/info-pages';
import { hubIndex, hubsFrom } from '@/lib/hubs';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n';

// Rendered per request, never at build: a build-time sitemap had no games in it. The API reads below are
// cached for an hour by the fetch cache, so a request costs no API call.
export const dynamic = 'force-dynamic';

const PAGES = ['/about', '/contact', '/disclaimer', '/privacy', '/terms'];

/**
 * A failed API read is a 500, which crawlers retry, never a sitemap without its games. Only games that are
 * published, have a real translation and live codes come from the API, each with the languages its page is
 * indexed in (plan 19, 5.1). Every entry lists its language alternates and a real last change (5.4).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, games] = await Promise.all([getSitemap(), getAllGames(DEFAULT_LOCALE)]);
  const base = env.siteUrl;
  const entries = (path: string, locales: readonly Locale[], lastModified?: string): MetadataRoute.Sitemap => {
    const languages = Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`]));
    return locales.map((l) => ({ url: `${base}/${l}${path}`, lastModified, alternates: { languages } }));
  };
  const indexed = data?.games ?? [];
  const newest = data?.lastModified ?? undefined;
  return [
    ...['', '/games', '/latest', '/trending'].flatMap((p) => entries(p, LOCALES, newest)),
    ...hubsFrom(games, DEFAULT_LOCALE).flatMap((h) => {
      const { locales, lastModified } = hubIndex(h, games, indexed);
      return entries(`/games/${h.slug}`, locales, lastModified);
    }),
    ...PAGES.flatMap((p) => entries(p, LOCALES, INFO_UPDATED)),
    ...indexed.flatMap((g) => entries(`/games/${g.slug}/codes`, g.locales, g.lastModified)),
  ];
}
