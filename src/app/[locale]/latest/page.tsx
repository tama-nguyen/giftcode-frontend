import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { toGameCardView } from '@/entities/game/model/game-card';
import { ListPager } from '@/features/game/list-pager';
import { ExpiringSoon } from '@/features/latest/expiring-soon';
import { GamesFilter } from '@/features/latest/games-filter';
import { LatestStats } from '@/features/latest/latest-stats';
import { LatestToolbar } from '@/features/latest/latest-toolbar';
import { isDefaultLatest, LATEST_PAGE_SIZE, latestApiQuery, latestQueryString, latestStats, parseLatestQuery } from '@/features/latest/model/query';
import { AdSlot } from '@/features/site/ad-slot';
import { CodeRows, rowFromPublic, rowLabels } from '@/features/site/code-row';
import { PageHeader } from '@/features/site/section';
import { getAds, getAllGames, getLatest, searchCodes } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { monthYear } from '@/lib/format';
import { fill, isLocale, t } from '@/lib/i18n';
import { jsonLd, latestLd, sitePageMeta } from '@/lib/seo';
import { Inbox } from '@/ui/icons/lucide';

// the view depends on the URL; the API reads under it stay cached by tag
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  const newest = (await getLatest(locale))?.[0]?.publishedAt;
  const q = parseLatestQuery(await searchParams);
  const meta = sitePageMeta(await getSite(locale), 'latest', locale, '/latest', fill(m.latestSeoTitle, { date: newest ? monthYear(newest, locale) : '' }).trim(), m.latestSeoDesc, { feed: true });
  // filtered views and later pages keep the plain page as canonical and stay out of the index
  return isDefaultLatest(q) ? meta : { ...meta, robots: { index: false, follow: true } };
}

const EXPIRING_CARDS = 3;
/** Rows before the ad; the ad sits between two cards, never inside one, and only on a long page. */
const BEFORE_AD = 8;

/**
 * Every game's codes in one place (docs/FRONTEND.md 2b.1): today's figures, the codes that end first,
 * then the full list with game, status and order, one page at a time. The rail filters by game.
 */
export default async function Latest({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const query = parseLatestQuery(await searchParams);
  const isFirst = query.page === 1 && !query.game && query.status === 'live';
  const [list, expiring, feed, games, ads, site] = await Promise.all([
    searchCodes(locale, latestApiQuery(query)),
    isFirst ? searchCodes(locale, { status: 'live', sort: 'expiring', limit: String(EXPIRING_CARDS * 2) }) : null,
    getLatest(locale),
    getAllGames(locale),
    getAds('latest', locale),
    getSite(locale),
  ]);
  const page = site.pages.latest;
  // eslint-disable-next-line react-hooks/purity -- a server component renders once per request; this time is part of that response
  const now = Date.now();
  const icons = new Map(games.map((g) => [g.slug, g]));
  const withCodes = games.filter((g) => g.activeCodeCount > 0).sort((a, b) => b.activeCodeCount - a.activeCodeCount).map(toGameCardView);
  const stats = latestStats(feed ?? [], withCodes.reduce((n, g) => n + g.activeCodeCount, 0), now);
  const rows = (list?.items ?? []).map((c) => rowFromPublic(c, c.gameSlug, locale, m, now));
  const ending = (expiring?.items ?? []).filter((c) => c.expiresAt).slice(0, EXPIRING_CARDS).map((c) => rowFromPublic(c, c.gameSlug, locale, m, now));
  const total = list?.total ?? 0;
  const labels = rowLabels(m);
  const filterHref = (slug: string) => `/${locale}/latest${latestQueryString({ ...query, game: slug, page: 1 })}#list`;

  return (
    <div className="shell grid items-start gap-x-8 gap-y-8 pb-16 lg:grid-cols-[minmax(0,1fr)_320px]">
      <VStack gap={8} className="min-w-0">
        <PageHeader title={page?.heading ?? m.latestTitle} subtitle={page?.intro ?? fill(m.latestSummary, { codes: stats.new24h, games: stats.games24h })} />
        <LatestStats stats={stats} m={m} />

        {ending.length > 0 && (
          <VStack as="section" aria-labelledby="ending" gap={4}>
            <VStack gap={1}>
              <Heading level={2} id="ending">{m.expiringSoon}</Heading>
              <Text type="supporting">{m.expiringSoonSub}</Text>
            </VStack>
            <ExpiringSoon rows={ending} games={icons} labels={labels} locale={locale} />
          </VStack>
        )}

        <VStack as="section" id="list" aria-labelledby="list-title" gap={5} className="scroll-mt-20">
          <VStack gap={1}>
            <Heading level={2} id="list-title">{m.latestList}</Heading>
            <Text type="supporting" hasTabularNumbers>{fill(m.latestResults, { n: total })}</Text>
          </VStack>
          <LatestToolbar query={query} games={withCodes} m={m} />
          {rows.length === 0
            ? <EmptyState icon={<Inbox className="size-8" aria-hidden />} title={feed?.length ? m.latestNoMatch : m.empty} headingLevel={3} />
            : (
              <VStack gap={6}>
                <CodeRows rows={rows.slice(0, BEFORE_AD)} labels={labels} locale={locale} games={icons} />
                {rows.length > BEFORE_AD && (
                  <>
                    <AdSlot ads={ads} slotKey="latest-mid" m={m} />
                    <CodeRows rows={rows.slice(BEFORE_AD)} labels={labels} locale={locale} games={icons} />
                  </>
                )}
              </VStack>
            )}
          <ListPager page={query.page} total={total} pageSize={LATEST_PAGE_SIZE} query={latestQueryString({ ...query, page: 1 }).slice(1)} anchor="list" m={m} />
        </VStack>
      </VStack>

      <VStack as="aside" gap={4} className="min-w-0 lg:sticky lg:top-20 lg:pt-8">
        {withCodes.length > 0 && (
          <Card variant="muted" padding={2}>
            <VStack as="section" aria-labelledby="by-game" gap={1}>
              <span className="block px-2 pt-2"><Text as="h2" id="by-game" size="lg" weight="bold">{m.byGame}</Text></span>
              <GamesFilter games={withCodes} current={query.game} allLabel={m.allGames} href={filterHref} />
            </VStack>
          </Card>
        )}
      </VStack>

      {feed?.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(latestLd(feed, locale, m.latestTitle)) }} /> : null}
    </div>
  );
}
