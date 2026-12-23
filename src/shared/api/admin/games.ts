'use client';

import type { GameDetail, GameItem, GameStatus, Translation, VnLicense } from '../contracts/admin';
import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';
import { toCodeLink } from './links';

export type GameSort = 'slug' | '-contentUpdatedAt';
export interface GameListQuery { page: number; pageSize: number; q?: string; status?: GameStatus; ecosystem?: string; vnLicense?: VnLicense; contentIncomplete?: boolean; sort?: GameSort }
export interface GamePage { items: GameItem[]; page: number; pageSize: number; total: number }

/** The API caps a page at 100 rows. */
const MAX_PAGE_SIZE = 100;

export const toGameRow = (g: Schemas['GameListItemResponse']): GameItem => ({
  id: g.id, slug: g.slug, name: g.name, status: g.status, ecosystem: g.ecosystem, isTrending: g.isTrending, adsEnabled: g.adsEnabled, contentUpdatedAt: g.contentUpdatedAt,
  activeCodes: g.activeCodes, pendingCodes: g.pendingCodes, locales: g.locales, iconUrl: g.iconUrl, developer: g.developer, accentColor: g.accentColor, catalogManaged: g.catalogManaged,
  vnLicense: g.vnLicense, contentComplete: g.contentComplete,
});

const toTranslation = (t: Schemas['AdminTranslationResponse']): Translation => ({
  name: t.name, altNames: t.altNames, description: t.description, redeemInstructions: t.redeemInstructions, tagline: t.tagline, guide: t.guide,
  faq: t.faq.map((f) => ({ q: f['q'] ?? '', a: f['a'] ?? '' })), seoTitle: t.seoTitle, seoDescription: t.seoDescription,
  kept: {
    requirements: t.requirements, releasePattern: t.releasePattern,
    troubleshooting: t.troubleshooting.map((f) => ({ q: f['q'] ?? '', a: f['a'] ?? '' })),
    redeemImages: t.redeemImages.map((i) => ({ step: i.step, mediaId: i.mediaId })),
  },
});

export function toGameDetail(g: Schemas['AdminGameResponse']): GameDetail {
  const translations: GameDetail['translations'] = {};
  for (const t of g.translations) if (t.locale === 'vi' || t.locale === 'en') translations[t.locale] = toTranslation(t);
  return {
    id: g.id, slug: g.slug, status: g.status, ecosystem: g.ecosystem, officialRedeemUrl: g.officialRedeemUrl, codesCaseSensitive: g.codesCaseSensitive, codePattern: g.codePattern,
    autoPublishOfficial: g.autoPublishOfficial, unknownAfterDays: g.unknownAfterDays, isTrending: g.isTrending, adsEnabled: g.adsEnabled, accentColor: g.accentColor,
    developer: g.developer, publisher: g.publisher, releaseDate: g.releaseDate, officialUrl: g.officialUrl, iconUrl: g.iconUrl, bannerUrl: g.bannerUrl, screenshots: g.screenshots,
    store: { appStoreId: g.store.appStoreId, googlePlayId: g.store.googlePlayId, robloxPlaceId: g.store.robloxPlaceId, steamAppId: g.store.steamAppId },
    catalogManaged: g.catalogManaged, vnLicense: g.vnLicense, vnLicenseRef: g.vnLicenseRef, publishedAt: g.publishedAt, contentUpdatedAt: g.contentUpdatedAt, translations, links: g.links.map(toCodeLink),
    platforms: g.platformSlugs, categories: g.categorySlugs,
    cover: g.cover ? { mediaId: g.cover.mediaId, url: g.cover.url, altVi: g.cover.altVi, altEn: g.cover.altEn } : null,
  };
}

export async function listAdminGames(query: GameListQuery): Promise<GamePage> {
  const data = unwrap(await adminApi.GET('/api/v1/admin/games', { params: { query } }));
  return { items: data.items.map(toGameRow), page: data.page, pageSize: data.pageSize, total: data.total };
}

/** Every game, for pickers: the pages are read one after another. */
export async function listAllGames(): Promise<GameItem[]> {
  const all: GameItem[] = [];
  for (let page = 1; ; page++) {
    const data = await listAdminGames({ page, pageSize: MAX_PAGE_SIZE, sort: 'slug' });
    all.push(...data.items);
    if (!data.items.length || all.length >= data.total) return all;
  }
}

export async function getAdminGame(id: string): Promise<GameDetail> {
  return toGameDetail(unwrap(await adminApi.GET('/api/v1/admin/games/{game_id}', { params: { path: { game_id: id } } })));
}

export async function createGame(body: Schemas['CreateGameRequest']): Promise<{ id: string }> {
  return { id: unwrap(await adminApi.POST('/api/v1/admin/games', { body })).id };
}

export async function updateGame(id: string, body: Schemas['UpdateGameRequest']): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/games/{game_id}', { params: { path: { game_id: id } }, body }));
}

export async function deleteGame(id: string): Promise<void> {
  unwrap(await adminApi.DELETE('/api/v1/admin/games/{game_id}', { params: { path: { game_id: id } } }));
}

const ACTION = { published: 'publish', draft: 'unpublish', archived: 'archive' } as const;

export async function setGameStatus(id: string, to: GameStatus): Promise<void> {
  unwrap(await adminApi.POST(`/api/v1/admin/games/{game_id}/actions/${ACTION[to]}`, { params: { path: { game_id: id } } }));
}
