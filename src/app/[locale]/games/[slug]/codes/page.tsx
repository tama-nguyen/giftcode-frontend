import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AdSlot } from '@/features/site/ad-slot';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameGrid } from '@/features/site/game-card';
import { GameInfo } from '@/features/site/game-info';
import { Guide, Steps } from '@/features/site/guide';
import { CodeGroups, NoLiveCodes, NoMatch } from '@/features/game/code-list';
import { CodeToolbar } from '@/features/game/code-toolbar';
import { categoriesIn, filterLive, groupByDay } from '@/features/game/model/code-view';
import { GameHero } from '@/features/game/game-hero';
import { ListPager } from '@/features/game/list-pager';
import { ARCHIVE_PAGE, codeQueryString, isVariant, LIVE_PAGE, parseCodeQuery, type CodeQuery } from '@/features/game/model/query';
import { getAds, getGame, listCodes, NO_ADS, resolveSlug, type SearchCode } from '@/shared/api/public/catalog';
import { env } from '@/lib/env';
import { formatDate, monthYear } from '@/lib/format';
import { fill, isLocale, t, type Locale } from '@/lib/i18n';
import { alternates, gameLd, gameModified, jsonLd, url } from '@/lib/seo';
import type { PublicCode, PublicGameDetail } from '@/shared/api/contracts/public';
import { ChevronDown } from '@/ui/icons/lucide';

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
  const live = g.codes.live.length;
  // month and year come from the newest real date on the page, never from the build time
  const modified = gameModified(g);
  const title = g.seoTitle ?? fill(m.gameTitle, { name: g.name, date: monthYear(modified, locale) });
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
    openGraph: { title, description, url: url(locale, `/games/${slug}/codes`), siteName: env.siteName, locale: locale === 'vi' ? 'vi_VN' : 'en_US', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

const Block = ({ id, title, anchor, children }: { id: string; title: string; anchor?: string; children: ReactNode }) => (
  <section aria-labelledby={id} id={anchor} className="mt-10 scroll-mt-20 sm:mt-12"><h2 id={id} className="mb-4 text-section font-bold tracking-tight sm:text-title">{title}</h2>{children}</section>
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
  const groups = groupByDay(view.items, locale, m, now);
  const base = `/${locale}/games/${slug}/codes`;
  const filtered = !!query.q || !!query.cat;
  const statusOnly = codeQueryString({ ...query, q: '', cat: null, sort: 'newest', page: 1 });

  return (
    <>
      <GameHero g={g} locale={locale} m={m} now={now} />
      <div className="shell grid items-start gap-x-8 pb-16 pt-4 sm:pt-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <section id="codes" aria-labelledby="codes-title" className="scroll-mt-28">
            <h2 id="codes-title" className="sr-only">{m.listHeading}</h2>
            <CodeToolbar query={query} counts={{ live, expired: expiredCount, all: allCount }} categories={categoriesIn([...g.codes.live, ...view.items])} m={m} />
            <div className="mt-4">
              {view.items.length > 0
                ? <CodeGroups groups={groups} gameSlug={slug} locale={locale} m={m} redeemUrl={g.officialRedeemUrl} />
                : query.status === 'live' && !filtered
                  ? <NoLiveCodes expiredHref={`${base}?status=expired`} submitHref={`/${locale}/submit?game=${slug}`} m={m} />
                  : <NoMatch resetHref={`${base}${statusOnly}`} m={m} />}
            </div>
            <ListPager page={query.page} total={view.total} pageSize={view.pageSize} query={codeQueryString(query).slice(1)} anchor="codes" m={m} />
          </section>

          {query.status === 'live' && view.items.length > 0 && <AdSlot ads={ads} slotKey="game-mid" m={m} />}

          {g.redeemInstructions && <Block id="redeem-title" anchor="redeem" title={m.howToRedeem}><Steps text={g.redeemInstructions} /></Block>}

          {(g.description || g.stats.topRewards.length > 0) && (
            <Block id="about" title={`${m.aboutGame} ${g.name}`}>
              {g.description && <p className="max-w-prose whitespace-pre-line text-base leading-relaxed text-fg-muted">{g.description}</p>}
              {g.stats.topRewards.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-body font-semibold">{m.topRewards}</h3>
                  <ul className="mt-2 flex flex-wrap gap-2">{g.stats.topRewards.map((r) => <li key={r.itemName} className="rounded-full bg-tint-amber px-3 py-1 text-small font-semibold">{r.itemName}{r.total ? <span className="font-mono tabular-nums"> ×{r.total.toLocaleString(locale)}</span> : ''}</li>)}</ul>
                </div>
              )}
            </Block>
          )}
          {g.description && <AdSlot ads={ads} slotKey="game-top" m={m} />}

          {g.guide && <Block id="guide" title={m.guideTitle}><Guide text={g.guide} /></Block>}

          {g.faq.length > 0 && (
            <Block id="faq" title={m.faq}>
              <div className="divide-y divide-border rounded-card border border-border bg-surface">
                {g.faq.map((f) => (
                  <details key={f.q} className="group px-4 sm:px-6">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-semibold">{f.q}<ChevronDown className="size-5 shrink-0 text-fg-subtle transition-transform duration-normal group-open:rotate-180" aria-hidden /></summary>
                    <p className="whitespace-pre-line pb-5 text-base leading-relaxed text-fg-muted">{f.a}</p>
                  </details>
                ))}
              </div>
            </Block>
          )}
        </div>

        <aside className="mt-10 min-w-0 space-y-8 xl:sticky xl:top-20 xl:mt-0">
          <GameInfo g={g} locale={locale} m={m} />
          <AdSlot ads={ads} slotKey="game-sidebar" m={m} variant="desktop" />
        </aside>
      </div>

      {g.related.length > 0 && (
        <section aria-labelledby="related" className="border-t border-border bg-surface py-10 sm:py-14">
          <div className="shell"><h2 id="related" className="mb-5 text-section font-bold tracking-tight sm:text-title">{m.related}</h2><GameGrid games={(g.related).map(toGameCardView)} locale={locale} m={m} /></div>
        </section>
      )}
      {gameLd(g, locale, m).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
    </>
  );
}
