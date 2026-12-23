'use client';

import type { AdKind, AdsOverview, Placement, PlacementMove } from '../contracts/admin';
import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

export type PartnerKind = Exclude<AdKind, 'placements'>;
export type NewPlacement = Schemas['CreatePlacementRequest'];
export type SlotKey = NewPlacement['slotKey'];
export type PageType = NewPlacement['pageType'];

const toPlacement = (p: Schemas['PlacementResponse']): Placement => ({
  id: p.id, slotKey: p.slotKey, pageType: p.pageType, locale: p.locale, provider: p.provider, config: p.config, enabled: p.enabled, startsAt: p.startsAt, endsAt: p.endsAt,
});

export async function getAdsOverview(): Promise<AdsOverview> {
  const data = unwrap(await adminApi.GET('/api/v1/admin/ads'));
  return {
    adsEnabled: data.adsEnabled,
    placements: data.placements.map(toPlacement),
    sponsored: data.sponsored.map((s) => ({ id: s.id, gameId: s.gameId, slug: s.slug, label: s.label, enabled: s.enabled, startsAt: s.startsAt, endsAt: s.endsAt })),
    affiliates: data.affiliates.map((a) => ({ id: a.id, gameId: a.gameId, label: a.label, url: a.url, enabled: a.enabled, startsAt: a.startsAt, endsAt: a.endsAt })),
  };
}

export async function setAdsEnabled(adsEnabled: boolean): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/ad-settings', { body: { adsEnabled } }));
}

export async function createPlacement(body: NewPlacement): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/ad-placements', { body }));
}

/** The content of a banner; its place changes with movePlacement. */
export async function updatePlacement(id: string, body: Pick<NewPlacement, 'locale' | 'provider' | 'config' | 'enabled' | 'startsAt' | 'endsAt'>): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/ad-placements/{placement_id}', { params: { path: { placement_id: id } }, body }));
}

/** Puts a banner in another slot. `swapWithId` is the banner seen there, which takes the old place; the API refuses when it changed meanwhile. */
export async function movePlacement(id: string, { pageType, slotKey, swapWithId }: PlacementMove): Promise<void> {
  const body = { pageType: pageType as PageType, slotKey: slotKey as SlotKey, swapWithId };
  unwrap(await adminApi.POST('/api/v1/admin/ad-placements/{placement_id}/actions/move', { params: { path: { placement_id: id } }, body }));
}

export async function togglePlacement(id: string, enabled: boolean): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/ad-placements/{placement_id}', { params: { path: { placement_id: id } }, body: { enabled } }));
}

export async function deletePlacement(id: string): Promise<void> {
  unwrap(await adminApi.DELETE('/api/v1/admin/ad-placements/{placement_id}', { params: { path: { placement_id: id } } }));
}

export async function createSponsored(body: Schemas['CreateSponsoredRequest']): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/sponsored-listings', { body }));
}

export async function createAffiliate(body: Schemas['CreateAffiliateRequest']): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/affiliate-links', { body }));
}

const RESOURCE = { sponsored: 'sponsored-listings', affiliates: 'affiliate-links' } as const;

export async function togglePartner(kind: PartnerKind, id: string, enabled: boolean): Promise<void> {
  unwrap(await adminApi.PATCH(`/api/v1/admin/${RESOURCE[kind]}/{item_id}`, { params: { path: { item_id: id } }, body: { enabled } }));
}

export async function deletePartner(kind: PartnerKind, id: string): Promise<void> {
  unwrap(await adminApi.DELETE(`/api/v1/admin/${RESOURCE[kind]}/{item_id}`, { params: { path: { item_id: id } } }));
}
