import type { Page, Schemas } from '../types';
import { adminApi, unwrap } from './http';

export const CHANNEL_PLATFORMS = ['x', 'facebook', 'discord', 'official_site', 'roblox_group', 'roblox_description', 'youtube', 'tiktok', 'other'] as const;
export type ChannelPlatform = (typeof CHANNEL_PLATFORMS)[number];
export type BoardSort = 'alert' | 'name' | 'popularity';
export const BOARD_PAGE_SIZE = 25;

export interface BoardFilter { q: string; platform: ChannelPlatform | ''; ecosystem: string; hasOpenAlert: boolean; sort: BoardSort; page: number }
export interface Channel { id: string; platform: string; url: string; region: string; isPrimary: boolean; access: string }
export interface BoardRow {
  gameId: string; slug: string; name: string; ecosystem: string; coverUrl: string | null;
  channels: Channel[];
  alert: { id: string; kind: string; summary: string; link: string | null; createdAt: string | null } | null;
  lastCodeAt: string | null; searchUrl: string;
}
export interface Candidate { code: string; rewards: string | null; expiresAt: string | null; exists: boolean }
export interface Extraction { game: { id: string; slug: string; name: string | null; confidence: number | null } | null; candidates: Candidate[] }

const toRow = (i: Schemas['ChannelBoardItemResponse']): BoardRow => ({
  gameId: i.game.id, slug: i.game.slug, name: i.game.name, ecosystem: i.game.ecosystem, coverUrl: i.game.coverUrl ?? null,
  channels: i.channels.map((c) => ({ id: c.id, platform: c.platform, url: c.url, region: c.region, isPrimary: c.isPrimary, access: c.access })),
  alert: i.openAlert ? { id: i.openAlert.id, kind: i.openAlert.kind, summary: i.openAlert.summary, link: i.openAlert.link ?? null, createdAt: i.openAlert.createdAt ?? null } : null,
  lastCodeAt: i.lastCodeAt ?? null, searchUrl: i.searchUrl,
});

export async function listChannelBoard(f: BoardFilter): Promise<Page<BoardRow>> {
  const query = {
    page: f.page, pageSize: BOARD_PAGE_SIZE, sort: f.sort,
    ...(f.q && { q: f.q }), ...(f.platform && { platform: [f.platform] }), ...(f.ecosystem && { ecosystem: f.ecosystem }), ...(f.hasOpenAlert && { hasOpenAlert: true }),
  };
  const data = unwrap(await adminApi.GET('/api/v1/admin/code-channels', { params: { query } }));
  return { ...data, items: data.items.map(toRow) };
}

/** Reads a pasted post; nothing is saved. */
export async function extractCodes(text: string, gameId: string | null): Promise<Extraction> {
  const data = unwrap(await adminApi.POST('/api/v1/admin/codes/actions/extract', { body: { text, ...(gameId && { gameId }) } }));
  return {
    game: data.game ? { id: data.game.id, slug: data.game.slug, name: data.game.name ?? null, confidence: data.game.confidence ?? null } : null,
    candidates: data.candidates.map((c) => ({ code: c.code, rewards: c.rewards ?? null, expiresAt: c.expiresAt ?? null, exists: c.exists })),
  };
}

/** done: the alert was handled (codes posted, or nothing new); dismissed: it was noise. */
export async function resolveAlert(id: string, status: 'done' | 'dismissed'): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/code-alerts/{alert_id}/actions/resolve', { params: { path: { alert_id: id } }, body: { status } }));
}
