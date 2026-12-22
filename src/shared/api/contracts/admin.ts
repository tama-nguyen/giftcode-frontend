/** Shapes of the admin HTTP API (/admin-api) the panel reads. */
export interface DashboardSeriesDay {
  /** UTC day, YYYY-MM-DD. */
  date: string;
  codesNew: number;
  codesExpired: number;
  copies: number;
  searches: number;
  redeemClicks: number;
}
export interface DashboardSeries { days: DashboardSeriesDay[] }


/** Responses of the admin API, as sent by apps/api. bigint ids and counts arrive as strings. */
export type Role = 'owner' | 'editor';
export interface Me { id: string; email: string; role: Role; csrfToken: string }

export const CODE_STATUSES = ['PENDING', 'ANNOUNCED', 'ACTIVE', 'UNKNOWN', 'EXPIRED', 'INVALID', 'REJECTED'] as const;
export type CodeStatus = (typeof CODE_STATUSES)[number];
export interface Page<T> { total: number; items: T[] }

export interface CodeItem {
  id: string; game_id: string; game_slug: string; code_raw: string; status: CodeStatus; region_scope: string; platform_scope: string; server_scope: string;
  expires_at: string | null; discovered_at: string; published_at: string | null; last_verified_at: string | null; confidence_score: number | string; needs_review: boolean; rewards: string | null; source_count: string;
}
export interface CodeDetail {
  id: string; code_raw: string; status: CodeStatus; region_scope: string; expires_at: string | null; min_requirements: string | null; admin_notes: string | null;
  sources: { id: string; source_url: string | null; seen_at: string; source_name: string | null; reliability: string | null }[];
  history: { id: string; from_status: CodeStatus | null; to_status: CodeStatus; reason: string | null; created_at: string }[];
  feedback: { kind: string; n: string }[];
}
export interface BulkResult { id: string; ok: boolean; error?: string }
export interface ImportResult { line: number; code?: string; state: 'new' | 'duplicate' | 'created' | 'invalid'; error?: string }

export type GameStatus = 'draft' | 'published' | 'archived';
export interface GameItem { id: string; slug: string; status: GameStatus; ecosystem: string; is_trending: boolean; ads_enabled: boolean; content_updated_at: string; name_en: string | null; active_codes: string; pending_codes: string; locales: string[]; icon_url?: string | null; developer?: string | null; accent_color?: string | null; catalog_managed?: boolean }
export interface Translation { locale: 'vi' | 'en'; name: string; alt_names: string[]; description: string; redeem_instructions: string; tagline: string | null; guide: string | null; faq: { q: string; a: string }[]; seo_title: string | null; seo_description: string | null }
export interface CodeLink { id: string; label: string; url: string; kind: LinkKind; enabled: boolean; last_checked_at: string | null }
export type LinkKind = 'official' | 'community' | 'redeem_page' | 'social';
export interface GameDetail {
  id: string; slug: string; status: GameStatus; ecosystem: string; official_redeem_url: string | null; codes_case_sensitive: boolean; code_pattern: string | null; auto_publish_official: boolean; unknown_after_days: number;
  is_trending: boolean; ads_enabled: boolean; accent_color: string | null; translations: Translation[]; links: CodeLink[]; platforms: string[]; categories: string[];
  cover: { url: string | null; altVi: string; altEn: string } | null;
  developer?: string | null; publisher?: string | null; release_date?: string | null; official_url?: string | null; icon_url?: string | null; catalog_managed?: boolean;
  store?: Partial<Record<'appStoreId' | 'googlePlayId' | 'robloxPlaceId' | 'steamAppId', string | null>>;
}
export type TaxonomyKind = 'platforms' | 'categories';
export interface Term { id: string; slug: string; names: Partial<Record<'vi' | 'en', string>> }
export type Taxonomy = Record<TaxonomyKind, Term[]>;

export type SourceHealth = 'ok' | 'idle' | 'failing' | 'paused' | 'stale';
export type Reliability = 'official' | 'trusted' | 'community' | 'unverified';
export interface SyncRun { id: string; status: string; trigger?: string; started_at: string; finished_at: string | null; codes_new: number | null; error_detail: string | null; error_code?: string | null }
export interface SourceItem {
  id: string; type: string; name: string; catalog_key?: string | null; reliability: Reliability; enabled: boolean; sync_interval_minutes: number; next_run_at: string | null; last_success_at: string | null;
  consecutive_failures: number; paused_reason: string | null; zero_code_runs: number; game_ids: string[]; last_run: SyncRun | null; health: SourceHealth;
}
export interface SourceList { supportedTypes: string[]; items: SourceItem[] }

export interface Queue { name: string; counts: Record<'created' | 'retry' | 'active' | 'completed' | 'failed' | 'cancelled', number>; cron: string | null; lastOkAt: string | null; lastFailedAt: string | null; runnable: boolean }
export interface WorkerOverview {
  schemaReady: boolean; worker: { alive: boolean; lastSeenAt: string | null }; queues: Queue[];
  outbox: { pending: number; retrying: number; oldestSeconds: number; lastError: string | null; lastProcessedAt: string | null };
  syncRuns24h: Record<string, number>;
  recentFailed: { id: string; name: string; failedAt: string | null; retryCount: number; message: string | null; data: unknown }[];
  active: { id: string; name: string; startedAt: string | null; data: unknown }[];
}

export type AdKind = 'placements' | 'sponsored' | 'affiliates';
export interface Placement { id: string; slot_key: string; page_type: string; locale: string | null; provider: string; config: Record<string, unknown>; enabled: boolean }
export interface AdsOverview {
  adsEnabled: boolean; placements: Placement[];
  sponsored: { id: string; game_id: string; slug: string; label: string; enabled: boolean }[];
  affiliates: { id: string; game_id: string | null; label: string; url: string; enabled: boolean }[];
}

export interface DashboardOverview {
  games: Partial<Record<GameStatus, number>>; codes: Partial<Record<CodeStatus, number>>; newCodes24h: number;
  review: { pendingCodes: number; flaggedCodes: number; submissions: number };
  recentRuns: (SyncRun & { source_id: string; name: string })[];
  sourceProblems: { id: string; name: string; enabled: boolean; consecutive_failures: number; paused_reason: string | null; zero_code_runs: number; last_success_at: string | null }[];
  /** Visitor reports in the last 24 hours, by kind (worked, expired, invalid...). */
  communityReports24h: Record<string, number>;
  automationHealth: 'healthy' | 'degraded' | 'warning';
}
export type SeriesDay = DashboardSeriesDay;
export interface Analytics {
  days: number; games: { slug: string; copies: string; redeems: string }[]; topSearches: { query: string; n: string }[]; searchesWithoutResults: { query: string; n: string }[];
  feedback: Record<string, number>;
  publicationLatencyMinutes: { average: number | null; p90: number | null; samples: number };
  sourceReliability: { id: string; name: string; reliability: Reliability; codes: string; bad: string; active: string }[];
}
