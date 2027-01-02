import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdSlot } from '@/features/site/ad-slot';
import { PageHeader } from '@/features/site/section';
import { isGamesVariant, parseGamesQuery } from '@/features/games/model/catalog';
import { AllGamesIndex } from '@/features/games/all-games-index';
import { GamesCatalog } from '@/features/games/games-catalog';
import { getAds, getAllGames } from '@/shared/api/public/catalog';
import { getSite } from '@/shared/api/public/site';
import { isLocale, t } from '@/lib/i18n';
import { sitePageMeta } from '@/lib/seo';

// the view depends on the filters in the URL, so it renders per request; the API reads under it stay cached by tag
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = t(locale);
  const meta = sitePageMeta(await getSite(locale), 'games', locale, '/games', m.gamesTitle, m.gamesSub);
  // filtered and paged views keep the plain list as canonical and stay out of the index
  return isGamesVariant(parseGamesQuery(await searchParams)) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function Games({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = t(locale);
  const [games, ads, sp, site] = await Promise.all([getAllGames(locale), getAds('game_list', locale), searchParams, getSite(locale)]);
  const page = site.pages.games;
  const query = parseGamesQuery(sp);
  return (
    <div className="shell pb-16">
      <PageHeader title={page?.heading ?? m.gamesTitle} subtitle={page?.intro ?? m.gamesSub} />
      <GamesCatalog games={games} query={query} locale={locale} m={m} base={`/${locale}/games`} midSlot={<AdSlot ads={ads} slotKey="list-mid" m={m} />} />
      {!isGamesVariant(query) && <AllGamesIndex games={games} locale={locale} m={m} />}
    </div>
  );
}
