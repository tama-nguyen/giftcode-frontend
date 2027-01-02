import { z } from 'zod';
import type { Locale } from './locale';

/**
 * Shapes of the public HTTP API (v1/public), copied from the old packages/contracts so the web app
 * stands on its own. Keep them in step with the backend by hand until they are generated from OpenAPI.
 */
export const PUBLIC_STATUS = z.enum(['ANNOUNCED', 'ACTIVE', 'UNKNOWN', 'EXPIRED']);
export type PublicStatus = z.infer<typeof PUBLIC_STATUS>;
export const FEEDBACK_KINDS = ['worked', 'expired', 'invalid', 'already_redeemed', 'region_locked', 'wrong_reward'] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

/** Reward kinds the backend will tag items with. Optional everywhere until the backend sends them. */
export const REWARD_CATEGORIES = ['premium_currency', 'currency', 'gacha_ticket', 'material', 'exp', 'stamina', 'cosmetic', 'other'] as const;
export type RewardCategory = (typeof REWARD_CATEGORIES)[number];
export const isRewardCategory = (v: unknown): v is RewardCategory => typeof v === 'string' && (REWARD_CATEGORIES as readonly string[]).includes(v);
export const SOURCE_RELIABILITY = ['official', 'trusted', 'community', 'unverified'] as const;
export type SourceReliability = (typeof SOURCE_RELIABILITY)[number];

export interface PublicReward { itemName: string; quantity: number | null; description?: string | null; category?: RewardCategory | null; iconUrl?: string | null }
export interface PublicSource { label: string; url: string | null; reliability?: SourceReliability | null }
export interface PublicCode {
  id: string;
  code: string;
  status: PublicStatus;
  rewards: PublicReward[];
  regionScope: string;
  platformScope: string;
  serverScope: string;
  minRequirements: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  lastVerifiedAt: string | null;
  sources: PublicSource[];
  feedback: { worked: number; failed: number };
}
export interface PublicGameCard {
  slug: string;
  name: string;
  ecosystem: string;
  coverUrl: string | null;
  coverAlt: string | null;
  platforms: string[];
  activeCodeCount: number;
  contentUpdatedAt: string;
  isTrending: boolean;
  iconUrl: string | null;
  developer: string | null;
  categories: { slug: string; name: string }[];
  accentColor: string | null;
}
export interface GameStoreIds {
  appStoreId: string | null;
  googlePlayId: string | null;
  robloxPlaceId: string | null;
  steamAppId: string | null;
}
/** One day of a game's update history; `added` names only the newest few of `addedCount`. */
export interface ChangelogDay { date: string; added: string[]; addedCount: number; expiredCount: number }
export interface GameActivity { changelog: ChangelogDay[]; cadenceDays: number | null; lastAddedAt: string | null }

/** The picture under one redeem step; `step` counts from 1. */
export interface RedeemImage { step: number; url: string; width: number | null; height: number | null; alt: string }
/** Where the game itself posts codes. */
export interface OfficialChannel { platform: string; url: string; region: string; isPrimary: boolean }

export interface PublicGameDetail extends PublicGameCard {
  description: string;
  redeemInstructions: string;
  redeemImages: RedeemImage[];
  officialChannels: OfficialChannel[];
  officialRedeemUrl: string | null;
  faq: { q: string; a: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
  altNames: string[];
  tagline: string;
  guide: string;
  publisher: string | null;
  releaseDate: string | null;
  officialUrl: string | null;
  store: GameStoreIds;
  stats: { liveCount: number; expiringSoonCount: number; newestPublishedAt: string | null; lastVerifiedAt: string | null; topRewards: { itemName: string; total: number | null; codes: number }[] };
  codes: { live: PublicCode[]; expired: PublicCode[] };
  related: PublicGameCard[];
  samePublisher: PublicGameCard[];
  availableLocales: Locale[];
  adsEnabled: boolean;
  activity: GameActivity;
}

