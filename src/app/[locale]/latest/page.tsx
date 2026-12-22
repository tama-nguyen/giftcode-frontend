import { EmptyState } from '@astryxdesign/core/EmptyState';
import type { Metadata } from 'next';
import { Inbox } from '@/ui/icons/lucide';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/features/site/ad-slot';
import { CodeCard, codeGrid } from '@/features/site/code-card';
import { PageHeader } from '@/features/site/section';
import { getAds, getAllGames, getLatest } from '@/shared/api/public/catalog';
import { monthYear } from '@/lib/format';
import { fill, isLocale, t } from '@/lib/i18n';
import { jsonLd, latestLd, pageMeta } from '@/lib/seo';

// pages built without an API come out empty, so they refresh quickly; tag revalidation makes real updates instant
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  const newest = (await getLatest(locale))?.[0]?.publishedAt;
  // the month in the title comes from the newest code, never from today's date
  return pageMeta(locale, '/latest', fill(m.latestSeoTitle, { date: newest ? monthYear(newest, locale) : '' }).trim(), m.latestSeoDesc, { feed: true });
}

export default async function Latest({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [latest, games, ads] = await Promise.all([getLatest(locale), getAllGames(locale), getAds('latest', locale)]);
  const items = latest ?? [];
  const bySlug = new Map(games.map((g) => [g.slug, g]));
  const card = (c: (typeof items)[number], i: number) => <CodeCard key={`${c.gameSlug}-${c.code}`} item={c} icon={bySlug.get(c.gameSlug)} locale={locale} m={m} index={i} />;
  return (
    <div className="shell pb-16">
      <PageHeader title={m.latestTitle} subtitle={m.latestPageSub} />
      {items.length === 0 && <div className="rounded-card border border-dashed border-border-strong bg-surface py-6"><EmptyState icon={<Inbox className="size-8" aria-hidden />} title={m.empty} /></div>}
      <ul className={codeGrid}>{items.slice(0, 12).map(card)}</ul>
      {items.length > 0 && <AdSlot ads={ads} slotKey="latest-mid" m={m} />}
      {items.length > 12 && <ul className={`${codeGrid} mt-3 lg:mt-4`}>{items.slice(12).map(card)}</ul>}
      {items.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(latestLd(items, locale, m.latestTitle)) }} />}
    </div>
  );
}
