import { Card } from '@astryxdesign/core/Card';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { toGameCardView } from '@/entities/game/model/game-card';
import { ListPager } from '@/features/site/list-pager';
import { RelatedGames } from '@/features/game/related-games';
import { LatestToolbar } from '@/features/latest/latest-toolbar';
import { LATEST_PAGE_SIZE, latestApiQuery, latestQueryString, parseLatestQuery } from '@/features/latest/model/query';
import { CodeRows, rowFromPublic, rowLabels } from '@/features/site/code-row';
import { GameGrid } from '@/features/site/game-card';
import { SearchEvent } from '@/features/site/search-event';
import { SearchForm } from '@/features/site/search-form';
import { getAllGames, getGames, searchCodes } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { fill, isLocale, t } from '@/lib/i18n';
import { sitePageMeta } from '@/lib/seo';
import { SearchX } from '@/ui/icons/lucide';

// every search is its own request (it reads ?q); without this the on-demand ISR of the locale layout
// makes reading searchParams a server error (500 on /search after plan 19)
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  // search result pages are never indexed: they are infinite combinations of thin content
  const m = t(locale);
  return { ...sitePageMeta(await getSite(locale), 'search', locale, '/search', m.searchTitle, m.heroSub), robots: { index: false, follow: true } };
}

const GAME_MATCHES = 6;
const SUGGESTED = 6;

/**
 * One search field, then what matched (docs/FRONTEND.md 2b.1): games by name as a short list with
 * icons, and codes as the same cards, filters and pages as the latest page. With nothing typed yet
 * it suggests the games with the most codes. The header hides its own field here.
 */
export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const query = parseLatestQuery(await searchParams);
  const hasQuery = query.q.length > 0;
  const [codes, all, matches, site] = await Promise.all([
    hasQuery ? searchCodes(locale, latestApiQuery(query)) : null,
    getAllGames(locale),
    // games by name too: a game without codes would otherwise look as if we did not know it
    query.q.length >= 2 && query.page === 1 ? getGames(locale, { q: query.q, sort: 'popular', limit: String(GAME_MATCHES) }) : null,
    getSite(locale),
  ]);
  const page = site.pages.search;
  // eslint-disable-next-line react-hooks/purity -- a server component renders once per request; this time is part of that response
  const now = Date.now();
  const icons = new Map(all.map((g) => [g.slug, g]));
  const withCodes = all.filter((g) => g.activeCodeCount > 0).sort((a, b) => b.activeCodeCount - a.activeCodeCount);
  const rows = (codes?.items ?? []).map((c) => rowFromPublic(c, c.gameSlug, locale, m, now));
  const total = codes?.total ?? 0;
  const games = (matches?.items ?? []).map(toGameCardView);

  return (
    <div className="shell pb-16">
      <VStack gap={8}>
        <VStack as="header" gap={4} className="pt-6 sm:pt-8">
          <Heading level={1}>{page?.heading ?? m.searchTitle}</Heading>
          {page?.intro && <Text color="secondary">{page.intro}</Text>}
          <span className="block max-w-2xl"><SearchForm locale={locale} m={m} initial={query.q} /></span>
        </VStack>

        {!hasQuery && (
          <VStack as="section" aria-labelledby="suggested" gap={4}>
            <Heading level={2} id="suggested">{m.popularGames}</Heading>
            <GameGrid games={withCodes.slice(0, SUGGESTED).map(toGameCardView)} locale={locale} m={m} />
          </VStack>
        )}

        {query.q.length >= 2 && query.page === 1 && <SearchEvent term={query.q} />}

        {hasQuery && (
          <div className="grid items-start gap-x-8 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <VStack as="section" id="list" aria-labelledby="results" gap={5} className="min-w-0 scroll-mt-20">
              <VStack gap={1}>
                <Heading level={2} id="results">{m.code}</Heading>
                <Text type="supporting" hasTabularNumbers>{fill(m.latestResults, { n: total })}</Text>
              </VStack>
              <LatestToolbar query={query} games={withCodes} m={m} />
              {rows.length
                ? <CodeRows rows={rows} labels={rowLabels(m)} locale={locale} games={icons} />
                : <EmptyState icon={<SearchX className="size-8" aria-hidden />} title={m.noResults} headingLevel={3} actions={<Button label={m.allGames} href={`/${locale}/games`} variant="secondary" />} />}
              <ListPager page={query.page} total={total} pageSize={LATEST_PAGE_SIZE} query={latestQueryString({ ...query, page: 1 }).slice(1)} anchor="list" m={m} />
            </VStack>

            {games.length > 0 && (
              <Card variant="muted" padding={2}>
                <VStack as="section" aria-labelledby="games" gap={1}>
                  <span className="block px-2 pt-2"><Text as="h2" id="games" size="lg" weight="bold">{m.games}</Text></span>
                  <RelatedGames games={games} locale={locale} m={m} />
                </VStack>
              </Card>
            )}
          </div>
        )}
      </VStack>
    </div>
  );
}
