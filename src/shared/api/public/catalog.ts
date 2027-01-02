import type { Locale } from '@/shared/api/contracts/locale';
import type { PublicCode, PublicGameCard, PublicGameDetail, PublicReward, PublicStatus } from '@/shared/api/contracts/public';
import type { Schemas } from '@/shared/api/types';
import { get, getImage } from './http';

/**
 * Public read API (`/api/v1/public`), server side only. Every page reads the backend through this
 * file, which turns the API's shapes into the page types in contracts/public.ts.
 */
export interface LatestItem { gameSlug: string; gameName: string; code: string; status: string; publishedAt: string; expiresAt: string | null; rewards: PublicReward[] }
export interface Taxonomy { slug: string; name: string }
export interface HomeData { trending: PublicGameCard[]; popular: PublicGameCard[]; newGames: PublicGameCard[]; latest: LatestItem[]; categories: Taxonomy[] }
export interface SitemapData { lastModified: string | null; games: { slug: string; lastModified: string; locales: Locale[] }[] }

type Card = Schemas['GameCardResponse'];
type ApiCode = Schemas['CodeResponse'];
type CodePage = Schemas['CodePageResponse'];

const card = (g: Card): PublicGameCard => ({
  slug: g.slug, name: g.name, ecosystem: g.ecosystem, coverUrl: g.coverUrl ?? null, coverAlt: g.coverAlt ?? null, platforms: g.platforms,
  activeCodeCount: g.activeCodeCount, contentUpdatedAt: g.contentUpdatedAt, isTrending: g.isTrending, iconUrl: g.iconUrl ?? null,
  developer: g.developer ?? null, categories: g.categories, accentColor: g.accentColor ?? null,
});
const upper = (s: string) => s.toUpperCase() as PublicStatus;
const reward = (r: Schemas['RewardResponse']): PublicReward => ({ itemName: r.itemName, quantity: r.quantity ?? null, description: r.description ?? null, category: r.category ?? null, iconUrl: r.iconUrl ?? null });
const code = (c: ApiCode): PublicCode => ({
  id: c.id, code: c.code, status: upper(c.status), regionScope: c.regionScope, platformScope: c.platformScope, serverScope: c.serverScope,
  minRequirements: c.minRequirements ?? null, publishedAt: c.publishedAt ?? null, expiresAt: c.expiresAt ?? null, lastVerifiedAt: c.lastVerifiedAt ?? null,
  rewards: c.rewards.map(reward),
  sources: c.sources.map((s) => ({ label: s.label, url: s.url ?? null, reliability: s.reliability })), feedback: c.feedback,
});
const latest = (c: ApiCode): LatestItem => ({ gameSlug: c.gameSlug, gameName: c.gameName, code: c.code, status: upper(c.status), publishedAt: c.publishedAt ?? '', expiresAt: c.expiresAt ?? null, rewards: c.rewards.map(reward) });
const SORT_GAMES: Record<string, string> = { popular: '-popularity', updated: '-updatedAt', name: 'name' };
const SORT_CODES: Record<string, string> = { newest: '-publishedAt', expiring: 'expiresAt' };
/** limit/offset (what the pages ask for) to page/pageSize; offsets are multiples of the size. */
const paging = (limit?: string, offset?: string) => {
  const size = Math.min(100, Math.max(1, Number(limit) || 20));
  return { pageSize: size, page: Math.floor((Number(offset) || 0) / size) + 1 };
};

export async function getHome(l: Locale): Promise<HomeData | null> {
  const h = await get<Schemas['HomeResponse']>('/home', { locale: l }, ['home', 'latest', 'ads']);
  return h && { trending: h.trending.map(card), popular: h.popular.map(card), newGames: h.newGames.map(card), latest: h.latest.map(latest), categories: h.categories };
}
/** Free text is never cached: every random word would leave an entry behind until the memory is full. */
const cacheFor = (q: string | undefined, seconds: number) => (q ? 0 : seconds);

export async function getGames(l: Locale, q: Record<string, string | undefined>) {
  const r = await get<Schemas['PageResponse_GameCardResponse_']>('/games', {
    locale: l, q: q.q, platform: q.platform, category: q.category, trending: q.trending, sort: SORT_GAMES[q.sort ?? ''] ?? q.sort, ...paging(q.limit, q.offset),
  }, ['games'], cacheFor(q.q, 3600));
  return r && { total: r.total, items: r.items.map(card) };
}
const PAGE_MAX = 100;
/** Every published game, 100 per call. Stops at 1000 so a wrong total can never loop for long. */
export async function getAllGames(l: Locale): Promise<PublicGameCard[]> {
  const first = await getGames(l, { sort: 'popular', limit: String(PAGE_MAX) });
  if (!first) return [];
  const offsets = Array.from({ length: Math.max(0, Math.ceil(Math.min(first.total, 1000) / PAGE_MAX) - 1) }, (_, i) => (i + 1) * PAGE_MAX);
  const rest = await Promise.all(offsets.map((o) => getGames(l, { sort: 'popular', limit: String(PAGE_MAX), offset: String(o) })));
  const seen = new Set<string>();
  return [first, ...rest].flatMap((r) => r?.items ?? []).filter((g) => !seen.has(g.slug) && seen.add(g.slug));
}

const gameCodes = (slug: string, l: Locale, status: 'live' | 'expired', pageSize: number) =>
  get<CodePage>(`/games/${encodeURIComponent(slug)}/codes`, { locale: l, status, sort: '-publishedAt', page: 1, pageSize }, [`game:${slug}`]);

/** The game page: details plus every live code and the newest expired ones (the detail endpoint does not carry codes). */
export async function getGame(slug: string, l: Locale): Promise<PublicGameDetail | null> {
  const [g, live, expired] = await Promise.all([
    get<Schemas['GameDetailResponse']>(`/games/${encodeURIComponent(slug)}`, { locale: l }, [`game:${slug}`, 'ads']),
    gameCodes(slug, l, 'live', 100), gameCodes(slug, l, 'expired', 50),
  ]);
  if (!g) return null;
  return {
    ...card(g), description: g.description, redeemInstructions: g.redeemInstructions,
    redeemImages: (g.redeemImages ?? []).map((i) => ({ step: i.step, url: i.url, width: i.width ?? null, height: i.height ?? null, alt: i.alt })),
    officialChannels: g.officialChannels ?? [],
    officialRedeemUrl: g.officialRedeemUrl ?? null, faq: g.faq,
    seoTitle: g.seoTitle ?? null, seoDescription: g.seoDescription ?? null, altNames: g.altNames, tagline: g.tagline, guide: g.guide,
    publisher: g.publisher ?? null, releaseDate: g.releaseDate ?? null, officialUrl: g.officialUrl ?? null,
    store: { appStoreId: g.store.appStoreId ?? null, googlePlayId: g.store.googlePlayId ?? null, robloxPlaceId: g.store.robloxPlaceId ?? null, steamAppId: g.store.steamAppId ?? null },
    stats: { ...g.stats, newestPublishedAt: g.stats.newestPublishedAt ?? null, lastVerifiedAt: g.stats.lastVerifiedAt ?? null, topRewards: g.stats.topRewards.map((r) => ({ itemName: r.itemName, total: r.total ?? null, codes: r.codes })) },
    codes: { live: (live?.items ?? []).map(code), expired: (expired?.items ?? []).map(code) },
    related: g.related.map(card), samePublisher: (g.samePublisher ?? []).map(card), availableLocales: g.availableLocales as Locale[], adsEnabled: g.adsEnabled,
    activity: { changelog: g.activity.changelog, cadenceDays: g.activity.cadenceDays ?? null, lastAddedAt: g.activity.lastAddedAt ?? null },
  };
}
/** The game's icon as a data URL for its social card, or null. */
export const getGameIcon = (slug: string) => getImage(`/games/${encodeURIComponent(slug)}/icon`);

export async function resolveSlug(slug: string): Promise<{ kind: 'found' } | { kind: 'redirect'; slug: string } | { kind: 'missing' } | null> {
  const r = await get<Schemas['SlugResolutionResponse']>(`/games/${encodeURIComponent(slug)}/resolve`, {}, ['games'], 300);
  if (!r) return null;
  return r.kind === 'redirect' && r.slug ? { kind: 'redirect', slug: r.slug } : r.kind === 'found' ? { kind: 'found' } : { kind: 'missing' };
}
/** Platforms and game types with their names in this language, for the games list filters. */
export const getTaxonomy = (l: Locale) => get<{ platforms: Taxonomy[]; categories: Taxonomy[] }>('/taxonomy', { locale: l }, ['games'], 3600);
/** The 50 newest live codes across games. */
export async function getLatest(l: Locale): Promise<LatestItem[] | null> {
  const r = await get<CodePage>('/codes', { locale: l, status: 'live', sort: '-publishedAt', page: 1, pageSize: 50 }, ['latest']);
  return r && r.items.map(latest);
}
export async function getTrending(l: Locale): Promise<PublicGameCard[] | null> {
  const r = await getGames(l, { trending: 'true', sort: 'popular', limit: '100' });
  return r && r.items;
}
export async function getSitemap(): Promise<SitemapData | null> {
  const r = await get<Schemas['SitemapResponse']>('/sitemap', {}, ['sitemap'], 3600);
  return r && { lastModified: r.lastModified ?? null, games: r.games.map((g) => ({ slug: g.slug, lastModified: g.lastModified, locales: g.locales as Locale[] })) };
}

export interface AdPlacement { slotKey: string; provider: string; config: Record<string, unknown> }
export interface AdsData { enabled: boolean; placements: AdPlacement[] }
export const NO_ADS: AdsData = { enabled: false, placements: [] };
export const getAds = async (pageType: string, l: Locale): Promise<AdsData> =>
  (await get<AdsData>('/ads', { pageType, locale: l }, ['ads'], 600)) ?? NO_ADS;

export interface SearchCode { id: string; gameSlug: string; gameName: string; code: string; status: string; regionScope: string; publishedAt: string | null; expiresAt: string | null; lastVerifiedAt: string | null; rewards: PublicReward[] }
export async function searchCodes(l: Locale, q: Record<string, string | undefined>) {
  const r = await get<CodePage>('/codes', {
    locale: l, q: q.q, status: q.status, gameSlug: q.gameSlug, sort: SORT_CODES[q.sort ?? ''] ?? q.sort, ...paging(q.limit, q.offset),
  }, ['latest', 'games'], cacheFor(q.q, 60));
  return r && { total: r.total, items: r.items.map((c): SearchCode => { const p = code(c); return { ...p, gameSlug: c.gameSlug, gameName: c.gameName }; }) };
}

/** One page of a game's (or every game's) codes, as the archive page shows them. */
export async function listCodes(l: Locale, f: { gameSlug?: string; status: 'live' | 'expired' | 'all'; q?: string; sort: 'newest' | 'expiring'; page: number; pageSize: number }) {
  const query = { locale: l, status: f.status, q: f.q || undefined, sort: SORT_CODES[f.sort], page: f.page, pageSize: f.pageSize };
  const r = f.gameSlug
    ? await get<CodePage>(`/games/${encodeURIComponent(f.gameSlug)}/codes`, query, [`game:${f.gameSlug}`], cacheFor(f.q, 60))
    : await get<CodePage>('/codes', query, ['latest', 'games'], cacheFor(f.q, 60));
  return { items: (r?.items ?? []).map((c) => ({ ...code(c), gameSlug: c.gameSlug, gameName: c.gameName })), total: r?.total ?? 0, page: f.page, pageSize: f.pageSize };
}
