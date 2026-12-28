import type { MetadataRoute } from 'next';
import { getAllGames, getSitemap } from '@/shared/api/public/catalog';
import { env } from '@/lib/env';
import { hubsFrom } from '@/lib/hubs';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n';

// Rendered per request, never at build: a build-time sitemap had no games in it. The API reads below are
// cached for an hour by the fetch cache, so a request costs no API call.
export const dynamic = 'force-dynamic';

/** A failed API read is a 500, which crawlers retry, never a sitemap without its games. Only games that are published, have a real translation and public codes are returned by the API; each locale entry lists its alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, games] = await Promise.all([getSitemap(), getAllGames(DEFAULT_LOCALE)]);
  const base = env.siteUrl;
  const hubs = hubsFrom(games, DEFAULT_LOCALE).map((h) => `/games/${h.slug}`);
  const out: MetadataRoute.Sitemap = LOCALES.flatMap((l) => ['', '/games', '/latest', '/trending', ...hubs].map((p) => ({ url: `${base}/${l}${p}`, lastModified: data?.lastModified ?? undefined })));
  for (const l of LOCALES) for (const p of ['/about', '/contact', '/disclaimer', '/privacy', '/terms']) out.push({ url: `${base}/${l}${p}` });
  for (const g of data?.games ?? []) {
    for (const l of g.locales) {
      out.push({
        url: `${base}/${l}/games/${g.slug}/codes`, lastModified: g.lastModified,
        alternates: { languages: Object.fromEntries(g.locales.map((x) => [x, `${base}/${x}/games/${g.slug}/codes`])) },
      });
    }
  }
  return out;
}
