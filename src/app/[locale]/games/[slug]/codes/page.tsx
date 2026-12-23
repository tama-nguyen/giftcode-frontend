import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { AdSlot } from '@/features/site/ad-slot';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameInfo } from '@/features/site/game-info';
import { Guide, Steps } from '@/features/site/guide';
import { CodeGroups, NoLiveCodes, NoMatch } from '@/features/game/code-list';
import { ExpiredCodes, EXPIRED_SHOWN } from '@/features/game/expired-codes';
import { CodeToolbar } from '@/features/game/code-toolbar';
import { categoriesIn, filterLive, groupRowsByDay } from '@/features/game/model/code-view';
import { GameHero } from '@/features/game/game-hero';
import { RelatedGames } from '@/features/game/related-games';
import { ListPager } from '@/features/game/list-pager';
import { ARCHIVE_PAGE, codeQueryString, isVariant, LIVE_PAGE, parseCodeQuery, type CodeQuery } from '@/features/game/model/query';
import { getAds, getGame, listCodes, NO_ADS, resolveSlug, type SearchCode } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { env } from '@/lib/env';
import { formatDate } from '@/lib/format';
import { fill, isLocale, t, type Locale } from '@/lib/i18n';
import { alternates, gameLd, gameModified, gamePageTitle, jsonLd, url } from '@/lib/seo';
import type { PublicCode, PublicGameDetail } from '@/shared/api/contracts/public';

// the view depends on ?status/q/sort/page, so it renders per request; the API reads under it stay cached by tag
export const dynamic = 'force-dynamic';

type SearchParams = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const g = await getGame(slug, locale);
  if (!g) return { robots: { index: false, follow: false } };
  const m = t(locale);
  const { siteName } = await getSite(locale);
  const live = g.codes.live.length;
  // month and year come from the newest real date on the page, never from the build time
  const modified = gameModified(g);
  const title = gamePageTitle(g, locale, m);
  const description = g.seoDescription ?? (live ? fill(m.gameDesc, { n: live, name: g.name, date: formatDate(modified, locale) }) : fill(m.gameDescEmpty, { name: g.name }));
  // our own card for every game: name, icon, accent and live-code count (app/og/game)
  const image = { url: `${env.siteUrl}/og/game/${locale}/${slug}`, width: 1200, height: 630, alt: title };
  // filtered, searched and paged views point their canonical at the plain page and stay out of the index
  const variant = isVariant(parseCodeQuery(await searchParams));
  return {
    title, description,
    alternates: alternates(locale, `/games/${slug}/codes`, g.availableLocales),
    // a page with no live codes or no real translation is kept out of the index to avoid thin content
    robots: variant || live === 0 || !g.availableLocales.includes(locale) ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: url(locale, `/games/${slug}/codes`), siteName, locale: locale === 'vi' ? 'vi_VN' : 'en_US', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

/** A titled block of the main column: an Astryx Section with a level-2 heading, linkable by anchor. */
const Block = ({ id, title, anchor, children }: { id: string; title: string; anchor?: string; children: ReactNode }) => (
  <VStack as="section" aria-labelledby={id} id={anchor} gap={3} className="scroll-mt-20">
    <Heading level={2} id={id}>{title}</Heading>
    <Section padding={4}>{children}</Section>
  </VStack>
);

type Listed = PublicCode | (SearchCode & Partial<Pick<PublicCode, 'sources' | 'feedback'>>);

/** The codes for the current view: live codes come with the game; expired and all are paged by the API. */
async function loadView(g: PublicGameDetail, query: CodeQuery, locale: Locale): Promise<{ items: Listed[]; total: number; pageSize: number }> {
  if (query.status === 'live') {
    const all = filterLive(g.codes.live, query);
    return { items: all.slice((query.page - 1) * LIVE_PAGE, query.page * LIVE_PAGE), total: all.length, pageSize: LIVE_PAGE };
  }
  const res = await listCodes(locale, { gameSlug: g.slug, status: query.status, q: query.q, sort: query.sort, page: query.page, pageSize: ARCHIVE_PAGE });
  // the game payload knows sources and votes for the codes it carries; reuse them where the ids match
  const known = new Map([...g.codes.live, ...g.codes.expired].map((c) => [c.id, c]));
  const items = res.items.map((c) => ({ ...c, sources: known.get(c.id)?.sources, feedback: known.get(c.id)?.feedback }))
    .filter((c) => !query.cat || c.rewards.some((r) => r.category === query.cat));
  return { items, total: res.total, pageSize: ARCHIVE_PAGE };
}

/** Tab counts. Live is free; the other two are one tiny cached call each. */
async function countFor(slug: string, status: 'expired' | 'all', locale: Locale) {
  const r = await listCodes(locale, { gameSlug: slug, status, sort: 'newest', page: 1, pageSize: 1 }).catch(() => null);
  return r?.total ?? null;
}

export default async function GameCodes({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const g = await getGame(slug, locale);
  if (!g) {
    // renamed games keep working: 301 to the new slug, otherwise a real 404
    const r = await resolveSlug(slug);
    if (r?.kind === 'redirect') permanentRedirect(`/${locale}/games/${r.slug}/codes`);
    notFound();
  }
  const m = t(locale);
  const query = parseCodeQuery(await searchParams);
  const live = g.codes.live.length;
  const [view, expiredCount, allCount, ads] = await Promise.all([
    loadView(g, query, locale),
    countFor(slug, 'expired', locale),
    countFor(slug, 'all', locale),
    // no ads on a page without codes, whatever the API says
    g.adsEnabled && live > 0 ? getAds('game_detail', locale) : Promise.resolve(NO_ADS),
  ]);
  // eslint-disable-next-line react-hooks/purity -- a server component renders once per request; this time is part of that response
  const now = Date.now();
  const groups = groupRowsByDay(view.items, slug, locale, m, now);
  const base = `/${locale}/games/${slug}/codes`;
  const filtered = !!query.q || !!query.cat;
  const statusOnly = codeQueryString({ ...query, q: '', cat: null, sort: 'newest', page: 1 });

  return (
    <>
      {/* one column on a phone: codes, then how to redeem and the facts, then the rest.
          From lg the rail sits beside both main blocks and stays in view. */}
      <div className="shell grid items-start gap-x-8 gap-y-8 pb-12 pt-4 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <VStack gap={8} className="min-w-0 lg:col-start-1">
          <GameHero g={g} locale={locale} m={m} now={now} />
          <VStack as="section" id="codes" aria-labelledby="codes-title" gap={5} className="scroll-mt-20">
            <h2 id="codes-title" className="sr-only">{m.listHeading}</h2>
            <CodeToolbar query={query} counts={{ live, expired: expiredCount, all: allCount }} categories={categoriesIn([...g.codes.live, ...view.items])} m={m} />
            {view.items.length > 0
              ? <CodeGroups groups={groups} gameSlug={slug} locale={locale} m={m} redeemUrl={g.officialRedeemUrl} />
              : query.status === 'live' && !filtered
                ? <NoLiveCodes expiredHref={`${base}?status=expired`} submitHref={`/${locale}/submit?game=${slug}`} m={m} />
                : <NoMatch resetHref={`${base}${statusOnly}`} m={m} />}
            <ListPager page={query.page} total={view.total} pageSize={view.pageSize} query={codeQueryString(query).slice(1)} anchor="codes" m={m} />
          </VStack>

          {query.status === 'live' && view.items.length > 0 && <AdSlot ads={ads} slotKey="game-mid" m={m} />}

        </VStack>

        {/* TapTap's right column: grey rounded panels, title inside */}
        <VStack as="aside" gap={4} className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {g.redeemInstructions && (
            <Card variant="muted" padding={4}>
              <VStack as="section" id="redeem" aria-labelledby="redeem-title" gap={3} className="scroll-mt-20">
                <Text as="h2" id="redeem-title" size="lg" weight="bold">{m.howToRedeem}</Text>
                <Steps text={g.redeemInstructions} />
              </VStack>
            </Card>
          )}
          {g.related.length > 0 && (
            <Card variant="muted" padding={2}>
              <VStack as="section" aria-labelledby="related" gap={1}>
                <span className="block px-2 pt-2"><Text as="h2" id="related" size="lg" weight="bold">{m.related}</Text></span>
                <RelatedGames games={g.related.slice(0, 8).map(toGameCardView)} locale={locale} m={m} />
              </VStack>
            </Card>
          )}
          <AdSlot ads={ads} slotKey="game-sidebar" m={m} variant="desktop" />
        </VStack>

        <VStack gap={8} className="min-w-0 lg:col-start-1">
          <Card padding={4}>
            <VStack as="section" aria-labelledby="info" gap={3}>
              <Text as="h2" id="info" size="lg" weight="bold">{m.gameInfo}</Text>
              <GameInfo g={g} locale={locale} m={m} />
            </VStack>
          </Card>
          {(g.description || g.stats.topRewards.length > 0) && (
            <Block id="about" title={`${m.aboutGame} ${g.name}`}>
              <VStack gap={4}>
                {g.description && <Text as="p" display="block" color="secondary" className="max-w-prose whitespace-pre-line">{g.description}</Text>}
                {g.stats.topRewards.length > 0 && (
                  <VStack gap={2}>
                    <Text weight="semibold">{m.topRewards}</Text>
                    <HStack gap={2} wrap="wrap">
                      {g.stats.topRewards.map((r) => <Token key={r.itemName} label={r.total ? `${r.itemName} ×${r.total.toLocaleString(locale)}` : r.itemName} />)}
                    </HStack>
                  </VStack>
                )}
              </VStack>
            </Block>
          )}
          {g.description && <AdSlot ads={ads} slotKey="game-top" m={m} />}

          {g.guide && <Block id="guide" title={m.guideTitle}><Guide text={g.guide} /></Block>}

          {g.faq.length > 0 && (
            <Block id="faq" title={m.faq}>
              <CollapsibleGroup type="multiple" hasDividers>
                {g.faq.map((f) => (
                  <Collapsible key={f.q} value={f.q} defaultIsOpen={false} trigger={<Text weight="semibold">{f.q}</Text>}>
                    <Text as="p" display="block" color="secondary" className="whitespace-pre-line">{f.a}</Text>
                  </Collapsible>
                ))}
              </CollapsibleGroup>
            </Block>
          )}

          {!isVariant(query) && <ExpiredCodes codes={g.codes.expired} total={Math.max(expiredCount ?? 0, Math.min(g.codes.expired.length, EXPIRED_SHOWN))} gameSlug={slug} allHref={`${base}?status=expired`} locale={locale} m={m} now={now} />}
        </VStack>
      </div>

      {gameLd(g, locale, m).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
    </>
  );
}
