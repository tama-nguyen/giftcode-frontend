'use client';

import type { Schemas } from '../types';
import { ApiError } from './client';
import { adminApi, unwrap } from './http';
import { toNavigation, type Navigation } from './navigation';

export const SITE_LOCALES = ['vi', 'en'] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];
export const PAGE_KEYS = ['home', 'games', 'latest', 'trending', 'search', 'submit', 'about', 'contact', 'privacy', 'terms', 'disclaimer'] as const;
export type PageKey = (typeof PAGE_KEYS)[number];
export const SOCIAL_KINDS = ['facebook', 'x', 'youtube', 'tiktok', 'discord', 'telegram', 'instagram', 'other'] as const;
export type SocialKind = (typeof SOCIAL_KINDS)[number];
export type SectionKey = Schemas['HomeSectionBody-Output']['key'];
export const MAX_SPOTLIGHTS = 12;

export type Localized<T> = Record<SiteLocale, T>;
export type SocialLink = { kind: SocialKind; url: string };
export type HomeSection = { key: SectionKey; enabled: boolean; limit: number };
export type SiteTexts = { tagline: string; footerNote: string };
export type PageTexts = { title: string; description: string; heading: string; intro: string; body: string };
export type SpotlightTexts = { kicker: string; title: string; description: string; ctaLabel: string };

/** Empty strings stand for "not set" everywhere in these types; the API gets null. */
export type SiteProfile = {
  siteName: string;
  logoUrl: string;
  ogImageUrl: string;
  contactEmail: string;
  operatorName: string;
  socials: SocialLink[];
  texts: Localized<SiteTexts>;
  homeSections: HomeSection[];
  /** The version that was read; saving over a newer one is refused. */
  updatedAt: string | null;
};
export type Tracking = { ga4MeasurementId: string; googleAdsId: string; googleAdsLabel: string; gtmContainerId: string };
export type SitePage = { key: PageKey; ogImageUrl: string; translations: Localized<PageTexts>; updatedAt: string | null };
export type SpotlightInput = {
  gameId: string;
  imageUrl: string;
  logoUrl: string;
  texts: Localized<SpotlightTexts>;
  ctaUrl: string;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
};
export type Spotlight = SpotlightInput & { id: string };
export type SiteContent = { profile: SiteProfile; tracking: Tracking; navigation: Navigation; defaultNavigation: Navigation; pages: SitePage[]; spotlights: Spotlight[] };

function localized<T extends Record<string, string>>(raw: Record<string, object> | undefined, fields: readonly (keyof T & string)[]): Localized<T> {
  const one = (locale: SiteLocale) => {
    const values = (raw?.[locale] ?? {}) as Partial<Record<string, string | null>>;
    return Object.fromEntries(fields.map((f) => [f, values[f] ?? ''])) as T;
  };
  return { vi: one('vi'), en: one('en') };
}

const toProfile = (p: Schemas['ProfileResponse']): SiteProfile => ({
  siteName: p.siteName,
  logoUrl: p.logoUrl ?? '',
  ogImageUrl: p.ogImageUrl ?? '',
  contactEmail: p.contactEmail ?? '',
  operatorName: p.operatorName ?? '',
  socials: p.socials.map((s) => ({ kind: s.kind, url: s.url })),
  texts: localized<SiteTexts>(p.texts, ['tagline', 'footerNote']),
  homeSections: p.homeSections.map((s) => ({ key: s.key, enabled: s.enabled, limit: s.limit })),
  updatedAt: p.updatedAt,
});

const toPage = (p: Schemas['PageResponse']): SitePage => ({
  key: p.key,
  ogImageUrl: p.ogImageUrl ?? '',
  translations: localized<PageTexts>(p.translations, ['title', 'description', 'heading', 'intro', 'body']),
  updatedAt: p.updatedAt,
});

const toSpotlight = (s: Schemas['SpotlightResponse']): Spotlight => ({
  id: s.id,
  gameId: s.gameId ?? '',
  imageUrl: s.imageUrl,
  logoUrl: s.logoUrl ?? '',
  texts: localized<SpotlightTexts>(s.texts, ['kicker', 'title', 'description', 'ctaLabel']),
  ctaUrl: s.ctaUrl ?? '',
  enabled: s.enabled,
  startsAt: s.startsAt,
  endsAt: s.endsAt,
});

export const toSiteContent = (data: Schemas['SiteContentResponse']): SiteContent => ({
  profile: toProfile(data.profile),
  tracking: { ...data.tracking },
  navigation: toNavigation(data.navigation, data.navigation.updatedAt),
  defaultNavigation: toNavigation(data.defaultNavigation, null),
  pages: data.pages.map(toPage),
  spotlights: data.spotlights.map(toSpotlight),
});

export async function getSiteContent(): Promise<SiteContent> {
  return toSiteContent(unwrap(await adminApi.GET('/api/v1/admin/site')));
}

export async function saveProfile(p: SiteProfile): Promise<void> {
  const body: Schemas['UpdateProfileRequest'] = {
    siteName: p.siteName.trim(),
    logoUrl: p.logoUrl.trim() || null,
    ogImageUrl: p.ogImageUrl.trim() || null,
    contactEmail: p.contactEmail.trim() || null,
    operatorName: p.operatorName.trim() || null,
    socials: p.socials.map((s) => ({ kind: s.kind, url: s.url.trim() })),
    texts: p.texts,
    homeSections: p.homeSections,
    expectedUpdatedAt: p.updatedAt,
  };
  unwrap(await adminApi.PUT('/api/v1/admin/site/profile', { body }));
}

/** Somebody else saved it after it was read here. */
export const isStale = (e: unknown): boolean => e instanceof ApiError && ['stale_profile', 'stale_page'].includes((e.body as { error?: { code?: string } } | null)?.error?.code ?? '');

export async function savePage(page: SitePage): Promise<void> {
  const body: Schemas['SavePageRequest'] = { translations: page.translations, ogImageUrl: page.ogImageUrl.trim() || null, expectedUpdatedAt: page.updatedAt };
  unwrap(await adminApi.PUT('/api/v1/admin/site/pages/{page_key}', { params: { path: { page_key: page.key } }, body }));
}

export async function saveTracking(t: Tracking): Promise<void> {
  const body: Schemas['UpdateTrackingRequest'] = {
    ga4MeasurementId: t.ga4MeasurementId.trim(),
    googleAdsId: t.googleAdsId.trim(),
    googleAdsLabel: t.googleAdsLabel.trim(),
    gtmContainerId: t.gtmContainerId.trim(),
  };
  unwrap(await adminApi.PUT('/api/v1/admin/site/tracking', { body }));
}

const toSpotlightBody = (s: SpotlightInput): Schemas['CreateSpotlightRequest'] => ({
  gameId: s.gameId || null,
  imageUrl: s.imageUrl.trim(),
  logoUrl: s.logoUrl.trim() || null,
  texts: s.texts,
  ctaUrl: s.ctaUrl.trim() || null,
  enabled: s.enabled,
  startsAt: s.startsAt,
  endsAt: s.endsAt,
});

export async function createSpotlight(input: SpotlightInput): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/site/spotlights', { body: toSpotlightBody(input) }));
}

export async function updateSpotlight(id: string, input: SpotlightInput): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/site/spotlights/{spotlight_id}', { params: { path: { spotlight_id: id } }, body: toSpotlightBody(input) }));
}

export async function setSpotlightEnabled(id: string, enabled: boolean): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/site/spotlights/{spotlight_id}', { params: { path: { spotlight_id: id } }, body: { enabled } }));
}

export async function deleteSpotlight(id: string): Promise<void> {
  unwrap(await adminApi.DELETE('/api/v1/admin/site/spotlights/{spotlight_id}', { params: { path: { spotlight_id: id } } }));
}

export async function reorderSpotlights(ids: string[]): Promise<void> {
  unwrap(await adminApi.PUT('/api/v1/admin/site/spotlights/order', { body: { ids } }));
}
