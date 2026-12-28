import { cache } from 'react';
import { env } from '@/lib/env';
import type { Locale } from '@/shared/api/contracts/locale';
import type { Schemas } from '@/shared/api/types';
import { get } from './http';

export const SECTION_KEYS = ['spotlight', 'trending', 'latest', 'popular', 'new_games', 'categories'] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export interface HomeSection { key: SectionKey; enabled: boolean; limit: number }

export type PageKey = 'home' | 'games' | 'latest' | 'trending' | 'search' | 'submit' | 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';
export interface PageContent { title: string | null; description: string | null; heading: string | null; intro: string | null; body: string | null; ogImageUrl: string | null; updatedAt: string | null }

export interface SocialLink { kind: string; url: string }
export interface SpotlightSlide {
  id: string; imageUrl: string; logoUrl: string | null; kicker: string | null; title: string | null; description: string | null;
  ctaLabel: string | null; ctaUrl: string | null; activeCodeCount: number;
}
export interface SiteTracking { gaId: string; adsId: string; adsLabel: string; gtmId: string }

export interface NavEntry { key: string | null; url: string | null; label: string | null }
export interface NavColumn { key: string | null; title: string | null; links: NavEntry[] }
export interface SiteNavigation { sidebar: NavEntry[]; footer: NavColumn[] }

/** What the admin's "Site" screen controls, in one language, ready for the pages. */
export interface SiteContent {
  siteName: string; logoUrl: string | null; ogImageUrl: string | null; contactEmail: string | null; operatorName: string | null;
  tagline: string | null; footerNote: string | null; socials: SocialLink[]; sections: HomeSection[];
  pages: Partial<Record<PageKey, PageContent>>; spotlights: SpotlightSlide[]; tracking: SiteTracking;
  navigation: SiteNavigation;
}

const DEFAULT_LIMIT = 8;
const entries = (...keys: string[]): NavEntry[] => keys.map((key) => ({ key, url: null, label: null }));
/** The menus while the API cannot be reached; the same as site/domain/navigation.py in the backend. */
const BUILT_IN_NAVIGATION: SiteNavigation = {
  sidebar: entries('home', 'games', 'latest', 'trending', 'genre', 'theme', 'ecosystem'),
  footer: [
    { key: 'explore', title: null, links: entries('games', 'latest', 'trending', 'search', 'submit') },
    { key: 'genres', title: null, links: [] },
    { key: 'information', title: null, links: entries('about', 'contact', 'privacy', 'terms', 'disclaimer') },
  ],
};
const isSectionKey = (k: string): k is SectionKey => (SECTION_KEYS as readonly string[]).includes(k);
const text = (v: string | null | undefined) => (v?.trim() ? v : null);

/** API answer to page content; `null` (no API) gives the built-in defaults so the site never breaks. */
export function toSite(r: Schemas['PublicSiteResponse'] | null): SiteContent {
  const sections = (r?.sections ?? []).flatMap((s): HomeSection[] => (isSectionKey(s.key) ? [{ key: s.key, enabled: s.enabled, limit: s.limit }] : []));
  return {
    siteName: text(r?.siteName) ?? env.siteName,
    logoUrl: text(r?.logoUrl),
    ogImageUrl: text(r?.ogImageUrl),
    contactEmail: text(r?.contactEmail) ?? text(env.contactEmail),
    operatorName: text(r?.operatorName) ?? text(env.operatorName),
    tagline: text(r?.tagline),
    footerNote: text(r?.footerNote),
    socials: (r?.socials ?? []).filter((s) => s.url.startsWith('https://')),
    sections: sections.length ? sections : SECTION_KEYS.map((key) => ({ key, enabled: true, limit: DEFAULT_LIMIT })),
    pages: Object.fromEntries((r?.pages ?? []).map((p) => [p.key, {
      title: text(p.title), description: text(p.description), heading: text(p.heading), intro: text(p.intro), body: text(p.body), ogImageUrl: text(p.ogImageUrl), updatedAt: p.updatedAt,
    }])),
    spotlights: (r?.spotlights ?? []).map((s) => ({
      id: s.id, imageUrl: s.imageUrl, logoUrl: text(s.logoUrl), kicker: text(s.kicker), title: text(s.title), description: text(s.description),
      ctaLabel: text(s.ctaLabel), ctaUrl: text(s.ctaUrl), activeCodeCount: s.game?.activeCodeCount ?? 0,
    })),
    tracking: {
      gaId: r?.tracking.ga4MeasurementId || env.gaId,
      adsId: r?.tracking.googleAdsId ?? '',
      adsLabel: r?.tracking.googleAdsLabel ?? '',
      gtmId: r?.tracking.gtmContainerId ?? '',
    },
    navigation: r?.navigation ?? BUILT_IN_NAVIGATION,
  };
}

/**
 * Read once per request; the layout, the metadata and the page all share it. Saving in admin revalidates the tag.
 * Only "nothing saved yet" (404) falls back to the built-in site. Any other failure throws, so ISR keeps the last
 * good page instead of caching one with the default name and an empty menu (docs/plans/19, A4).
 */
export const getSite = cache(async (locale: Locale): Promise<SiteContent> =>
  toSite(await get<Schemas['PublicSiteResponse']>('/site', { locale }, ['site'], 300)));
