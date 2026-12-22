import type { Locale } from '@/shared/api/contracts/locale';
import type { PublicGameCard, PublicGameDetail, PublicReward } from '@/shared/api/contracts/public';
import { get } from './http';

/**
 * Public read API, server side only. Everything the pages read from the backend goes through this
 * file, so moving to the new FastAPI contract (`/api/v1/public`, page/pageSize) is a change here.
 */
export interface LatestItem { gameSlug: string; gameName: string; code: string; status: string; publishedAt: string; expiresAt: string | null; rewards: string | null }
export interface Taxonomy { slug: string; name: string }
export interface HomeData { trending: PublicGameCard[]; popular: PublicGameCard[]; newGames: PublicGameCard[]; latest: LatestItem[]; categories: Taxonomy[] }
export interface SitemapData { lastModified: string | null; games: { slug: string; lastModified: string; locales: Locale[] }[] }

export const getHome = (l: Locale) => get<HomeData>(`/home?locale=${l}`, ['home', 'latest', 'ads']);
export const getGames = (l: Locale, q: Record<string, string | undefined>) => {
  const p = new URLSearchParams({ locale: l, ...Object.fromEntries(Object.entries(q).filter(([, v]) => v)) as Record<string, string> });
  return get<{ total: number; items: PublicGameCard[] }>(`/games?${p}`, ['games']);
};
const PAGE_MAX = 50;
/** Every published game (the API returns at most 50 per call). Stops at 1000 so a wrong total can never loop for long. */
export async function getAllGames(l: Locale): Promise<PublicGameCard[]> {
  const first = await getGames(l, { sort: 'popular', limit: String(PAGE_MAX) });
  if (!first) return [];
  const offsets = Array.from({ length: Math.max(0, Math.ceil(Math.min(first.total, 1000) / PAGE_MAX) - 1) }, (_, i) => (i + 1) * PAGE_MAX);
  const rest = await Promise.all(offsets.map((o) => getGames(l, { sort: 'popular', limit: String(PAGE_MAX), offset: String(o) })));
  const seen = new Set<string>();
  return [first, ...rest].flatMap((r) => r?.items ?? []).filter((g) => !seen.has(g.slug) && seen.add(g.slug));
}
export const getGame = (slug: string, l: Locale) => get<PublicGameDetail>(`/games/${encodeURIComponent(slug)}?locale=${l}`, [`game:${slug}`, 'ads']);
export const resolveSlug = (slug: string) => get<{ kind: 'found' } | { kind: 'redirect'; slug: string } | { kind: 'missing' }>(`/games/${encodeURIComponent(slug)}/resolve`, ['games'], 300);
/** Platforms and game types with their names in this language, for the games list filters. */
export const getTaxonomy = (l: Locale) => get<{ platforms: Taxonomy[]; categories: Taxonomy[] }>(`/taxonomy?locale=${l}`, ['games'], 3600);
export const getLatest = (l: Locale) => get<LatestItem[]>(`/latest?locale=${l}`, ['latest']);
export const getTrending = (l: Locale) => get<PublicGameCard[]>(`/trending?locale=${l}`, ['home', 'games']);
export const getSitemap = () => get<SitemapData>('/sitemap', ['sitemap'], 3600);

export interface AdPlacement { slotKey: string; provider: string; config: Record<string, unknown> }
export interface AdsData { enabled: boolean; placements: AdPlacement[] }
export const NO_ADS: AdsData = { enabled: false, placements: [] };
export const getAds = async (pageType: string, l: Locale): Promise<AdsData> =>
  (await get<AdsData>(`/ads?pageType=${pageType}&locale=${l}`, ['ads'], 600)) ?? NO_ADS;

export interface SearchCode { id: string; gameSlug: string; gameName: string; code: string; status: string; regionScope: string; publishedAt: string | null; expiresAt: string | null; lastVerifiedAt: string | null; rewards: PublicReward[] }
export const searchCodes = (l: Locale, q: Record<string, string | undefined>) => {
  const p = new URLSearchParams({ locale: l, ...Object.fromEntries(Object.entries(q).filter(([, v]) => v)) as Record<string, string> });
  return get<{ total: number; items: SearchCode[] }>(`/codes?${p}`, ['latest', 'games'], 60);
};

/**
 * Paging adapter: the UI speaks page/pageSize, the current API speaks limit/offset. When the new
 * backend ships `{items,page,pageSize,total}`, only this function changes.
 */
export async function listCodes(l: Locale, f: { gameSlug?: string; status: 'live' | 'expired' | 'all'; q?: string; sort: 'newest' | 'expiring'; page: number; pageSize: number }) {
  const r = await searchCodes(l, { gameSlug: f.gameSlug, status: f.status, q: f.q || undefined, sort: f.sort, limit: String(f.pageSize), offset: String((f.page - 1) * f.pageSize) });
  return { items: r?.items ?? [], total: r?.total ?? 0, page: f.page, pageSize: f.pageSize };
}
