import type { Metadata } from 'next';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { ChevronLeft, ChevronRight, SearchX } from '@/ui/icons/lucide';
import { notFound } from 'next/navigation';
import { CodeCard, codeGrid } from '@/features/site/code-card';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameGrid } from '@/features/site/game-card';
import { PageHeader } from '@/features/site/section';
import { SearchCodesForm } from '@/features/site/search-codes-form';
import { getAllGames, getGames, searchCodes } from '@/shared/api/public/catalog';
import { formatRewards } from '@/lib/format';
import { isLocale, t } from '@/lib/i18n';

const PAGE = 24;
type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  // search result pages are never indexed: they are infinite combinations of thin content
  return { title: t(locale).searchTitle, robots: { index: false, follow: true } };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const m = t(locale);
  const q = (one(sp.q) ?? '').trim().slice(0, 80);
  const status = ['live', 'expired', 'all'].includes(one(sp.status) ?? '') ? one(sp.status)! : 'live';
  const sort = one(sp.sort) === 'expiring' ? 'expiring' : 'newest';
  const offset = Math.max(0, Math.min(100000, Math.floor(Number(one(sp.offset)) || 0)));
  const [data, all, matches] = await Promise.all([
    searchCodes(locale, { q: q || undefined, status, sort, limit: String(PAGE), offset: String(offset) }),
    getAllGames(locale),
    // games by name too: a game without codes would otherwise look as if we did not know it
    q.length >= 2 && offset === 0 ? getGames(locale, { q, sort: 'popular', limit: '6' }) : null,
  ]);
  const bySlug = new Map(all.map((g) => [g.slug, g]));
  const link = (o: number) => `/${locale}/search?${new URLSearchParams({ ...(q && { q }), status, sort, offset: String(o) })}`;
  const total = data?.total ?? 0;
  return (
    <div className="shell pb-16">
      <PageHeader title={m.searchTitle} />
      <SearchCodesForm locale={locale} m={m} initial={{ q, status, sort }} />

      {Boolean(matches?.items.length) && <section aria-labelledby="games" className="mt-8"><h2 id="games" className="mb-3 text-section font-semibold">{m.games}</h2><GameGrid games={(matches!.items).map(toGameCardView)} locale={locale} m={m} /></section>}

      <section aria-labelledby="results" className="mt-8">
        <h2 id="results" className="mb-3 text-section font-semibold">{m.code} <span className="ml-1 text-body font-semibold text-fg-muted">{total} {m.results}</span></h2>
        {data?.items.length ? (
          <ul className={codeGrid}>{data.items.map((c) => <CodeCard key={c.id} item={{ ...c, rewards: formatRewards(c.rewards, locale) || null }} icon={bySlug.get(c.gameSlug)} locale={locale} m={m} />)}</ul>
        ) : <div className="rounded-card border border-dashed border-border-strong bg-surface py-6"><EmptyState icon={<SearchX className="size-8" aria-hidden />} title={m.noResults} headingLevel={3} actions={<Button label={m.allGames} href={`/${locale}/games`} variant="secondary" />} /></div>}
        {total > PAGE && (
          <nav aria-label={m.pagination} className="mt-6 flex justify-between gap-3">
            {offset > 0 ? <Button label={m.prev} href={link(Math.max(0, offset - PAGE))} rel="prev" variant="secondary" icon={<ChevronLeft className="size-4" aria-hidden />} /> : <span />}
            {offset + PAGE < total && <Button label={m.next} href={link(offset + PAGE)} rel="next" variant="secondary" endContent={<ChevronRight className="size-4" aria-hidden />} />}
          </nav>
        )}
      </section>
    </div>
  );
}
