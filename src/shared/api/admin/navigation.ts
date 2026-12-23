'use client';

import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

type Names = { vi: string; en: string };
export type NavKey = NonNullable<Schemas['NavLinkBody-Output']['key']>;
export type ColumnKey = NonNullable<Schemas['NavColumnBody-Output']['key']>;
/** A built-in entry (`key`) or the owner's own link (`url`). `id` only tells rows apart while editing. */
export type NavLink = { id: string; key: NavKey | null; url: string; enabled: boolean; labels: Names };
export type NavColumn = { id: string; key: ColumnKey | null; enabled: boolean; titles: Names; links: NavLink[] };
export type Navigation = { sidebar: NavLink[]; footer: NavColumn[]; /** The version that was read; saving over a newer one is refused. */ updatedAt: string | null };

const toLink = (l: Schemas['NavLinkBody-Output'], i: number): NavLink => ({ id: l.key ?? `own-${i}`, key: l.key ?? null, url: l.url ?? '', enabled: l.enabled, labels: { ...l.labels } });

export const toNavigation = (n: Schemas['NavigationBody'], updatedAt: string | null): Navigation => ({
  sidebar: n.sidebar.map(toLink),
  footer: n.footer.map((c, i) => ({ id: c.key ?? `own-${i}`, key: c.key ?? null, enabled: c.enabled, titles: { ...c.titles }, links: c.links.map(toLink) })),
  updatedAt,
});

const linkBody = (l: NavLink): Schemas['NavLinkBody-Input'] => ({ ...(l.key ? { key: l.key } : { url: l.url.trim() }), enabled: l.enabled, labels: l.labels });

export async function saveNavigation(n: Navigation): Promise<void> {
  const body: Schemas['UpdateNavigationRequest'] = {
    sidebar: n.sidebar.map(linkBody),
    footer: n.footer.map((c) => ({ ...(c.key && { key: c.key }), enabled: c.enabled, titles: c.titles, links: c.links.map(linkBody) })),
    expectedUpdatedAt: n.updatedAt,
  };
  unwrap(await adminApi.PUT('/api/v1/admin/site/navigation', { body }));
}
