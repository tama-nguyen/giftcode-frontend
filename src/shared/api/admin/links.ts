'use client';

import type { CodeLink, LinkKind } from '../contracts/admin';
import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

export interface LinkInput { label: string; url: string; kind: LinkKind }

export const toCodeLink = (l: Schemas['LinkResponse']): CodeLink => ({ id: l.id, label: l.label, url: l.url, kind: l.kind, enabled: l.enabled, sort: l.sort, lastCheckedAt: l.lastCheckedAt });

export async function listLinks(gameId: string): Promise<CodeLink[]> {
  return unwrap(await adminApi.GET('/api/v1/admin/games/{game_id}/links', { params: { path: { game_id: gameId } } })).items.map(toCodeLink);
}

export async function addLink(gameId: string, input: LinkInput & { sort: number }): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/games/{game_id}/links', { params: { path: { game_id: gameId } }, body: input }));
}

export async function updateLink(gameId: string, linkId: string, changes: Partial<LinkInput> & { enabled?: boolean }): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/games/{game_id}/links/{link_id}', { params: { path: { game_id: gameId, link_id: linkId } }, body: changes }));
}

export async function markLinkChecked(gameId: string, linkId: string): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/games/{game_id}/links/{link_id}/actions/mark-checked', { params: { path: { game_id: gameId, link_id: linkId } } }));
}

export async function deleteLink(gameId: string, linkId: string): Promise<void> {
  unwrap(await adminApi.DELETE('/api/v1/admin/games/{game_id}/links/{link_id}', { params: { path: { game_id: gameId, link_id: linkId } } }));
}
