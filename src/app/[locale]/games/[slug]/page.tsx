import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { AdSlot } from '@/features/site/ad-slot';
import { PageHeader } from '@/features/site/section';
import { isGamesVariant, parseGamesQuery } from '@/features/games/model/catalog';
import { GamesCatalog } from '@/features/games/games-catalog';
import { getAds, getAllGames, getSitemap, resolveSlug } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { ANIME, hubIndex, hubsFrom, inHub, inlineName, type Hub } from '@/lib/hubs';
import { fill, isLocale, t, type Locale, type Messages } from '@/lib/i18n';
import { alternates, breadcrumbLd, jsonLd, pageMeta, url } from '@/lib/seo';

// the view depends on ?status/q/sort/page, so it renders per request; the API reads under it stay cached by tag
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function load(slug: string, locale: Locale) {
  const games = await getAllGames(locale);
  return { games, hub: hubsFrom(games, locale).find((h) => h.slug === slug) };
}

/** Hubs whose name already says "game" (Game Việt, Mobile games) or reads better in its own words get their own copy. */
const OWN_COPY: Record<string, (m: Messages) => { title: string; sub: string }> = {
  [ANIME]: (m) => ({ title: m.hubAnimeTitle, sub: m.hubAnimeSub }),
  vn: (m) => ({ title: m.hubVnTitle, sub: m.hubVnSub }),
  mobile: (m) => ({ title: m.hubMobileTitle, sub: m.hubMobileSub }),
};
const copyFor = (hub: Hub, m: Messages) =>
  OWN_COPY[hub.slug]?.(m) ?? { title: fill(m.hubTitle, { name: inlineName(hub) }), sub: fill(m.hubSub, { name: inlineName(hub) }) };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const { games, hub } = await load(slug, locale);
  if (!hub) return { robots: { index: false, follow: false } };
  const c = copyFor(hub, t(locale));
  const site = await getSite(locale);
  const path = `/games/${slug}`;
  // a hub is indexed in the languages most of its games are (plan 19, 5.1): /en/games/vn lists Vietnamese pages
  const { locales } = hubIndex(hub, games, (await getSitemap())?.games ?? []);
  const meta = { ...pageMeta(locale, path, c.title, c.sub, { siteName: site.siteName, image: site.ogImageUrl }), alternates: alternates(locale, path, locales) };
  const hidden = !locales.includes(locale) || isGamesVariant(parseGamesQuery(await searchParams));
  return hidden ? { ...meta, robots: { index: false, follow: true } } : meta;
}

/** Landing page for one category or ecosystem (/games/anime, /games/roblox). Exists only with enough games; see lib/hubs. */
export default async function GameHub({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const { games, hub } = await load(slug, locale);
  if (!hub) {
    const r = await resolveSlug(slug);
    if (r && r.kind !== 'missing') permanentRedirect(`/${locale}/games/${r.kind === 'redirect' ? r.slug : slug}/codes`);
    notFound();
  }
  const m = t(locale);
  const c = copyFor(hub, m);
  const ads = await getAds('game_list', locale);
  const list = games.filter((g) => inHub(g, hub));
  const ld = [
    breadcrumbLd([{ name: m.home, item: url(locale) }, { name: m.games, item: url(locale, '/games') }, { name: c.title, item: url(locale, `/games/${slug}`) }]),
    { '@context': 'https://schema.org', '@type': 'ItemList', name: c.title, itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.name, url: url(locale, `/games/${g.slug}/codes`) })) },
  ];
  return (
    <div className="shell pb-16">
      <PageHeader title={c.title} subtitle={c.sub} />
      <GamesCatalog games={list} query={parseGamesQuery(await searchParams)} locale={locale} m={m} base={`/${locale}/games/${slug}`} fixed={hub.kind === 'category' ? 'category' : undefined} midSlot={<AdSlot ads={ads} slotKey="list-mid" m={m} />} />
      {ld.map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
    </div>
  );
}
