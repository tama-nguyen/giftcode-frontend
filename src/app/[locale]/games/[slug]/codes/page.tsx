import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Card } from '@astryxdesign/core/Card';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { AboutGame } from '@/features/game/about-game';
import { OfficialChannels } from '@/features/game/official-channels';
import { RedeemSteps } from '@/features/game/redeem-steps';
import { UpdateLog } from '@/features/game/update-log';
import { AdSlot } from '@/features/site/ad-slot';
import { afterCopyPartner } from '@/features/site/partner-view';
import { SponsorCard } from '@/features/site/sponsor-card';
import { toGameCardView } from '@/entities/game/model/game-card';
import { rowFromPublic } from '@/features/site/code-row';
import { CodeList, NoLiveCodes, NoMatch } from '@/features/game/code-list';
import { ExpiredCodes, EXPIRED_SHOWN } from '@/features/game/expired-codes';
import { CodeToolbar } from '@/features/game/code-toolbar';
import { categoriesIn, rewardsFirst } from '@/features/game/model/code-view';
import { countFor, loadView } from '@/features/game/model/load-view';
import { GameHero } from '@/features/game/game-hero';
import { GameSummary } from '@/features/game/game-summary';
import { RelatedGames } from '@/features/game/related-games';
import { ListPager } from '@/features/site/list-pager';
import { CODE_PAGE, codeQueryString, isVariant, parseCodeQuery } from '@/features/game/model/query';
import { getAds, getGame, NO_ADS, resolveSlug } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { env, needsConsent } from '@/lib/env';
import { fill, isLocale, t } from '@/lib/i18n';
import { alternates, gameDescription, gameLd, gameModified, gamePageTitle, jsonLd, url } from '@/lib/seo';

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
  const query = parseCodeQuery(await searchParams);
  // a plain later page (?page=2, nothing else) lists codes of its own: it keeps its own canonical and can be
  // indexed; filtered, searched and sorted views point at the plain page and stay out of the index
  const later = query.page > 1 && !isVariant({ ...query, page: 1 }) && (query.page - 1) * CODE_PAGE < live;
  const path = `/games/${slug}/codes${later ? `?page=${query.page}` : ''}`;
  const title = gamePageTitle(g, locale, m) + (later ? ` · ${fill(m.pageN, { n: query.page })}` : '');
  const description = gameDescription(g, locale, m);
  // our own card for every game: name, icon, accent and live-code count (app/og/game)
  const image = { url: `${env.siteUrl}/og/game/${locale}/${slug}`, width: 1200, height: 630, alt: title };
  const hidden = (isVariant(query) && !later) || live === 0 || !g.availableLocales.includes(locale);
  return {
    title, description,
    alternates: alternates(locale, path, g.availableLocales),
    // a page with no live codes or no real translation is kept out of the index to avoid thin content
    robots: hidden ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: url(locale, `/games/${slug}/codes`), siteName, locale: locale === 'vi' ? 'vi_VN' : 'en_US', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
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
  const [view, expiredCount, allCount, ads, { tracking }] = await Promise.all([
    loadView(g, query, locale),
    countFor(slug, 'expired', locale),
    countFor(slug, 'all', locale),
    // no ads on a page without codes, whatever the API says
    g.adsEnabled && live > 0 ? getAds('game_detail', locale) : Promise.resolve(NO_ADS),
    getSite(locale),
  ]);
  // eslint-disable-next-line react-hooks/purity -- a server component renders once per request; this time is part of that response
  const now = Date.now();
  const rows = rewardsFirst(view.items).map((c) => rowFromPublic(c, slug, locale, m, now));
  const partner = afterCopyPartner(ads, m);
  const base = `/${locale}/games/${slug}/codes`;
  const filtered = !!query.q || !!query.cat;
  const statusOnly = codeQueryString({ ...query, q: '', cat: null, sort: 'newest', page: 1 });

  return (
    <>
      {/* one column on a phone: codes, then expired codes, then the rest.
          From lg the rail sits beside both main blocks and stays in view. */}
      <div className="shell grid items-start gap-x-8 gap-y-8 pb-12 pt-4 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <VStack gap={8} className="min-w-0 lg:col-start-1">
          <GameHero g={g} locale={locale} m={m} />
          <VStack as="section" id="codes" aria-labelledby="codes-title" gap={5} className="scroll-mt-20">
            <h2 id="codes-title" className="sr-only">{m.listHeading}</h2>
            <CodeToolbar query={query} counts={{ live, expired: expiredCount, all: allCount }} categories={query.status === 'live' ? categoriesIn(g.codes.live) : []} m={m} />
            {view.items.length > 0
              ? <CodeList rows={rows} totals={view.totals} locale={locale} m={m} redeemUrl={g.officialRedeemUrl} />
              : query.status === 'live' && !filtered
                ? <NoLiveCodes expiredHref={`${base}?status=expired`} submitHref={`/${locale}/submit?game=${slug}`} m={m} />
                : <NoMatch resetHref={`${base}${statusOnly}`} m={m} />}
            <ListPager page={query.page} total={view.total} pageSize={view.pageSize} query={codeQueryString(query).slice(1)} anchor="codes" m={m} />
            {/* under the list, not in the header: above it, it pushed the first code off a 375×667 phone */}
            <GameSummary g={g} locale={locale} m={m} />
          </VStack>

          {query.status === 'live' && view.items.length > 0 && <AdSlot ads={ads} slotKey="game-mid" m={m} variant="stacked" />}

        </VStack>

        {/* TapTap's right column: grey rounded panels, title inside */}
        <VStack as="aside" gap={4} className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-stretch">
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
          {!isVariant(query) && <ExpiredCodes codes={g.codes.expired} total={Math.max(expiredCount ?? 0, Math.min(g.codes.expired.length, EXPIRED_SHOWN))} gameSlug={slug} allHref={`${base}?status=expired`} locale={locale} m={m} now={now} />}
          <UpdateLog activity={g.activity} modified={gameModified(g)} locale={locale} m={m} />
          <RedeemSteps g={g} locale={locale} m={m} />
          <OfficialChannels channels={g.officialChannels} m={m} />
          <AboutGame g={g} locale={locale} m={m} />
          {g.description && <AdSlot ads={ads} slotKey="game-top" m={m} variant="stacked" />}

        </VStack>
      </div>

      {partner && <SponsorCard partner={partner} labels={{ open: m.sponsorOpen, close: m.close }} gameSlug={slug} locale={locale} asksConsent={needsConsent(tracking.gaId, tracking.adsId, tracking.gtmId)} />}
      {gameLd(g, locale, m).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
    </>
  );
}
