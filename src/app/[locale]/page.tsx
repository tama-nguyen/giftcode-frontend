import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/features/site/ad-slot';
import { CodesByGame, groupByGame } from '@/features/site/codes-by-game';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameGrid } from '@/features/site/game-card';
import { FeaturedGames } from '@/features/site/featured-games';
import { HubTiles } from '@/features/site/hub-tiles';
import { Section } from '@/features/site/section';
import { getAds, getAllGames, getHome } from '@/shared/api/public/catalog';
import { env } from '@/lib/env';
import { ANIME, hubsFrom, inHub } from '@/lib/hubs';
import { isLocale, t } from '@/lib/i18n';
import { jsonLd, latestLd, pageMeta } from '@/lib/seo';

// pages built without an API come out empty, so they refresh quickly; tag revalidation makes real updates instant
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  return pageMeta(locale, '', m.heroTitle, m.heroSub, { feed: true });
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [home, games, ads] = await Promise.all([getHome(locale), getAllGames(locale), getAds('home', locale)]);
  const bySlug = new Map(games.map((g) => [g.slug, g]));
  // eslint-disable-next-line react-hooks/purity -- one render per revalidation; the relative times belong to that render
  const now = Date.now();
  const latest = home?.latest ?? [];
  const trending = home?.trending ?? [];
  const hubs = hubsFrom(games, locale);
  // games with codes first: an anime fan should land on something to copy
  const anime = games.filter((g) => inHub(g, { kind: 'category', slug: ANIME })).sort((a, b) => Number(b.activeCodeCount > 0) - Number(a.activeCodeCount > 0));
  return (
    <>
      {/* TapTap opens straight on the games; the page's one h1 is kept for readers and search engines */}
      <h1 className="sr-only">{m.heroTitle}</h1>

      {trending.length > 0 && (
        <Section id="trending" eyebrow={m.trendingEyebrow} title={m.trendingNow} more={{ href: `/${locale}/trending`, label: m.viewAll }}>
          <FeaturedGames games={trending.slice(0, 6).map(toGameCardView)} locale={locale} labels={{ liveCodes: m.statLive }} />
        </Section>
      )}

      {latest.length > 0 && (
        <Section id="latest" eyebrow={m.latestEyebrow} title={m.latest} subtitle={m.latestSub} more={{ href: `/${locale}/latest`, label: m.viewAll }}>
          <CodesByGame groups={groupByGame(latest, bySlug, locale, m, now, 2).slice(0, 6)} locale={locale} m={m} />
        </Section>
      )}

      {anime.length > 0 && (
        <Section id="anime" tone="tint" eyebrow={m.animeEyebrow} title={m.animeTitle} subtitle={m.animeSub} more={hubs.some((h) => h.slug === ANIME) ? { href: `/${locale}/games/${ANIME}`, label: m.animeAll } : undefined}>
          <GameGrid games={(anime.slice(0, 12)).map(toGameCardView)} locale={locale} m={m} />
        </Section>
      )}

      {latest.length > 0 && <div className="shell"><AdSlot ads={ads} slotKey="home-mid" m={m} /></div>}

      {hubs.length > 1 && (
        <Section id="browse" title={m.browseTitle} subtitle={m.browseSub} more={{ href: `/${locale}/games`, label: m.allGames }}>
          <HubTiles hubs={hubs.slice(0, 8)} games={games} locale={locale} m={m} />
        </Section>
      )}

      {games.length > 0 && hubs.length < 2 && (
        <Section id="popular" title={m.popularGames} more={{ href: `/${locale}/games`, label: m.allGames }}><GameGrid games={(games.slice(0, 12)).map(toGameCardView)} locale={locale} m={m} /></Section>
      )}

      {Boolean(home?.newGames.length) && games.length > 12 && (
        <Section id="new-games" title={m.newGames} subtitle={m.newGamesSub}><GameGrid games={(home!.newGames.slice(0, 6)).map(toGameCardView)} locale={locale} m={m} /></Section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ '@context': 'https://schema.org', '@type': 'WebSite', name: env.siteName, url: `${env.siteUrl}/${locale}`, inLanguage: locale, potentialAction: { '@type': 'SearchAction', target: `${env.siteUrl}/${locale}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }) }} />
      {latest.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(latestLd(latest.slice(0, 9), locale, m.latest)) }} />}
    </>
  );
}
