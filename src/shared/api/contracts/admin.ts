/** Shapes of the admin HTTP API (/admin-api) the panel reads. */
/** Responses of the admin API, as sent by apps/api. bigint ids and counts arrive as strings. */
import type { Schemas } from '../types';

export type Role = 'owner' | 'editor';
export interface Me { id: string; email: string; role: Role; csrfToken: string }

export { CODE_STATUSES, type CodeStatus } from '../types';
export interface Page<T> { total: number; items: T[] }

export type GameStatus = 'draft' | 'published' | 'archived';
export type VnLicense = Schemas['VnLicense'];
export interface GameItem { vnLicense: VnLicense; id: string; slug: string; name: string | null; status: GameStatus; ecosystem: string; isTrending: boolean; adsEnabled: boolean; contentUpdatedAt: string | null; activeCodes: number; pendingCodes: number; locales: string[]; iconUrl: string | null; developer: string | null; accentColor: string | null; catalogManaged: boolean }
export interface Translation { name: string; altNames: string[]; description: string; redeemInstructions: string; tagline: string; guide: string; faq: { q: string; a: string }[]; seoTitle: string | null; seoDescription: string | null;
  /** Not edited in the panel. Sent back on save, because a translation is replaced as a whole. */
  kept: Required<Pick<Schemas['TranslationBody'], 'requirements' | 'releasePattern' | 'troubleshooting' | 'redeemImages'>> }
export interface CodeLink { id: string; label: string; url: string; kind: LinkKind; enabled: boolean; sort: number; lastCheckedAt: string | null }
export type LinkKind = 'official' | 'community' | 'redeem_page' | 'social';
export interface GameDetail {
  id: string; slug: string; status: GameStatus; ecosystem: string; officialRedeemUrl: string | null; codesCaseSensitive: boolean; codePattern: string | null; autoPublishOfficial: boolean; unknownAfterDays: number;
  isTrending: boolean; adsEnabled: boolean; accentColor: string | null; translations: Partial<Record<'vi' | 'en', Translation>>; links: CodeLink[]; platforms: string[]; categories: string[];
  cover: { mediaId: string; url: string | null; altVi: string; altEn: string } | null;
  developer: string | null; publisher: string | null; releaseDate: string | null; officialUrl: string | null; iconUrl: string | null; bannerUrl: string | null; screenshots: string[];
  catalogManaged: boolean; publishedAt: string | null; contentUpdatedAt: string | null;
  vnLicense: VnLicense; vnLicenseRef: string | null;
  store: Record<'appStoreId' | 'googlePlayId' | 'robloxPlaceId' | 'steamAppId', string | null>;
}
export type TaxonomyKind = 'platforms' | 'categories';
export interface Term { id: string; slug: string; names: Partial<Record<'vi' | 'en', string>> }
export type Taxonomy = Record<TaxonomyKind, Term[]>;

export type SourceHealth = 'ok' | 'idle' | 'failing' | 'paused' | 'stale';
export type Reliability = 'official' | 'trusted' | 'community' | 'unverified';

export type AdKind = 'placements' | 'sponsored' | 'affiliates';
export interface Placement { id: string; slotKey: string; pageType: string; locale: string | null; provider: string; config: Record<string, unknown>; enabled: boolean; startsAt: string | null; endsAt: string | null }
export type PlacementMove = { pageType: string; slotKey: string; swapWithId: string | null };
export interface AdsOverview {
  adsEnabled: boolean; placements: Placement[];
  sponsored: { id: string; gameId: string; slug: string; label: string; enabled: boolean; startsAt: string | null; endsAt: string | null }[];
  affiliates: { id: string; gameId: string | null; label: string; url: string; enabled: boolean; startsAt: string | null; endsAt: string | null }[];
}
