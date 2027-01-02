import type { Metadata } from 'next';
import { Fragment, type ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/features/site/ad-slot';
import { CodesByGame, groupByGame } from '@/features/site/codes-by-game';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameGrid } from '@/features/site/game-card';
import { FeaturedGames } from '@/features/site/featured-games';
import { visibleSections } from '@/features/site/home-sections';
import { HubLinks } from '@/features/site/hub-links';
import { HubTiles } from '@/features/site/hub-tiles';
import { Section } from '@/features/site/section';
import { MAX_SLIDES, Spotlight, withGameSlides } from '@/features/site/spotlight/spotlight';
import { getAds, getAllGames, getHome } from '@/shared/api/public/catalog';
import { getSite, type HomeSection, type SectionKey } from '@/shared/api/public/site';
import { ANIME, hubsFrom, inHub } from '@/lib/hubs';
import { fill, isLocale, t } from '@/lib/i18n';
import { homeDescription, jsonLd, latestLd, siteLd, sitePageMeta } from '@/lib/seo';

// pages built without an API come out empty, so they refresh quickly; tag revalidation makes real updates instant
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  const [site, games, home] = await Promise.all([getSite(locale), getAllGames(locale), getHome(locale)]);
  const description = homeDescription(m, games, home?.trending ?? [], home?.popular ?? []) ?? m.heroSub;
  const meta = sitePageMeta(site, 'home', locale, '', fill(m.homeSeoTitle, { site: site.siteName }), description, { feed: true });
  // absolute: the brand is already in the title, whether it is ours or the owner's
  return { ...meta, title: { absolute: String(meta.title) } };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [home, games, ads, site] = await Promise.all([getHome(locale), getAllGames(locale), getAds('home', locale), getSite(locale)]);
  const bySlug = new Map(games.map((g) => [g.slug, g]));
  // eslint-disable-next-line react-hooks/purity -- one render per revalidation; the relative times belong to that render
  const now = Date.now();
  const latest = home?.latest ?? [];
  const trending = home?.trending ?? [];
  const popular = home?.popular ?? [];
  const newGames = home?.newGames ?? [];
  const hubs = hubsFrom(games, locale);
  // games with codes first: an anime fan should land on something to copy
  const anime = games.filter((g) => inHub(g, { kind: 'category', slug: ANIME })).sort((a, b) => Number(b.activeCodeCount > 0) - Number(a.activeCodeCount > 0));
  const sections = visibleSections(site.sections);
  const spotlightLimit = sections.find((s) => s.key === 'spotlight')?.limit ?? 0;
  // the API lists trending games by name; the hero wants the ones with the most codes to copy first
  const slides = withGameSlides(site.spotlights, [...[...trending].sort((a, b) => b.activeCodeCount - a.activeCodeCount), ...popular].map(toGameCardView), locale, m);
  // two rotating blocks on one page compete: under a spotlight, the trending games are a plain grid
  const hasSpotlight = slides.length > 0 && spotlightLimit > 0;
  const grid = (list: typeof games, limit: number) => <GameGrid games={list.slice(0, limit).map(toGameCardView)} locale={locale} m={m} />;

  const blocks: Record<SectionKey, (s: HomeSection) => ReactNode> = {
    spotlight: () => <Spotlight slides={slides} limit={MAX_SLIDES} locale={locale} m={m} />,
    trending: ({ limit }) => trending.length > 0 && (
      <Section id="trending" eyebrow={m.trendingEyebrow} title={m.trendingNow} more={{ href: `/${locale}/trending`, label: m.viewAll }}>
        {hasSpotlight ? grid(trending, limit) : <FeaturedGames games={trending.slice(0, limit).map(toGameCardView)} locale={locale} labels={{ liveCodes: m.statLive }} />}
      </Section>
    ),
    latest: ({ limit }) => latest.length > 0 && (
      <>
        <Section id="latest" eyebrow={m.latestEyebrow} title={m.latest} subtitle={m.latestSub} more={{ href: `/${locale}/latest`, label: m.viewAll }}>
          <CodesByGame groups={groupByGame(latest, bySlug, locale, m, now, 2).slice(0, limit)} locale={locale} m={m} />
        </Section>
        <div className="shell"><AdSlot ads={ads} slotKey="home-mid" m={m} /></div>
      </>
    ),
    popular: ({ limit }) => popular.length > 0 && (
      <Section id="popular" title={m.popularGames} more={{ href: `/${locale}/games`, label: m.allGames }}>{grid(popular, limit)}</Section>
    ),
    new_games: ({ limit }) => newGames.length > 0 && (
      <Section id="new-games" title={m.newGames} subtitle={m.newGamesSub}>{grid(newGames, limit)}</Section>
    ),
    categories: ({ limit }) => (
      <>
        {anime.length > 0 && (
          <Section id="anime" tone="tint" eyebrow={m.animeEyebrow} title={m.animeTitle} subtitle={m.animeSub} more={hubs.some((h) => h.slug === ANIME) ? { href: `/${locale}/games/${ANIME}`, label: m.animeAll } : undefined}>
            {grid(anime, 12)}
          </Section>
        )}
        {hubs.length > 1 && (
          <Section id="browse" title={m.browseTitle} subtitle={m.browseSub} more={{ href: `/${locale}/games`, label: m.allGames }}>
            <HubTiles hubs={hubs.slice(0, limit)} games={games} locale={locale} m={m} />
            {/* the tiles stop at the owner's limit; the rest still get a link from here */}
            <HubLinks hubs={hubs.slice(limit)} locale={locale} m={m} counts />
          </Section>
        )}
      </>
    ),
  };

  return (
    <>
      {/* TapTap opens straight on the games; the page's one h1 is kept for readers and search engines */}
      <h1 className="sr-only">{site.pages.home?.heading ?? m.heroTitle}</h1>

      {sections.map((s) => <Fragment key={s.key}>{blocks[s.key](s)}</Fragment>)}

      {siteLd(site, locale).map((d) => <script key={d['@type']} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
      {latest.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(latestLd(latest.slice(0, 9), locale, m.latest)) }} />}
    </>
  );
}
