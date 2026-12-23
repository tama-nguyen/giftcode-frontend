import { EmptyState } from '@astryxdesign/core/EmptyState';
import type { Metadata } from 'next';
import { Gamepad2 } from '@/ui/icons/lucide';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/features/site/ad-slot';
import { toGameCardView } from '@/entities/game/model/game-card';
import { GameGrid } from '@/features/site/game-card';
import { PageHeader } from '@/features/site/section';
import { getAds, getTrending } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { isLocale, t } from '@/lib/i18n';
import { sitePageMeta } from '@/lib/seo';

// pages built without an API come out empty, so they refresh quickly; tag revalidation makes real updates instant
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  return sitePageMeta(await getSite(locale), 'trending', locale, '/trending', m.trendingTitle, m.trendingSub);
}

export default async function Trending({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [games, ads, site] = await Promise.all([getTrending(locale), getAds('trending', locale), getSite(locale)]);
  const page = site.pages.trending;
  return (
    <div className="shell pb-16">
      <PageHeader title={page?.heading ?? m.trendingTitle} subtitle={page?.intro ?? m.trendingSub} />
      {games?.length ? <><GameGrid games={(games).map(toGameCardView)} locale={locale} m={m} /><AdSlot ads={ads} slotKey="trending-mid" m={m} /></> : <div className="rounded-card border border-dashed border-border-strong bg-surface py-6"><EmptyState icon={<Gamepad2 className="size-8" aria-hidden />} title={m.empty} /></div>}
    </div>
  );
}
