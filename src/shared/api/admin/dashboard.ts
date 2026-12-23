import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';
import { toSourceRow, type RunRow, type SourceRow } from './sources';

export interface SeriesDay {
  /** UTC day, YYYY-MM-DD. */
  date: string;
  codesNew: number;
  codesExpired: number;
  copies: number;
  searches: number;
  redeemClicks: number;
}
export type AutomationHealth = 'healthy' | 'warning' | 'degraded';
export interface ReviewRow { id: string; code: string; gameName: string; rewards: string; discoveredAt: string | null }
export interface ActivityRow { id: string; action: string; entityType: string; entityId: string | null; adminEmail: string | null; createdAt: string }
export type RecentRun = RunRow & { source: SourceRow };

export interface DashboardView {
  liveCodes: number;
  newCodes24h: number;
  openAlerts: number;
  failingSources: number;
  automationHealth: AutomationHealth;
  review: { pending: number; flagged: number; submissions: number };
  /** Visitor reports in the last 24 hours that say a code did not work. */
  badReports24h: number;
  syncRuns24h: { succeeded: number; failed: number };
  reviewQueue: ReviewRow[];
  sources: SourceRow[];
  recentRuns: RecentRun[];
  activity: ActivityRow[];
}

const HEALTHS: AutomationHealth[] = ['healthy', 'warning', 'degraded'];
const rewardText = (rewards: Schemas['AdminRewardResponse'][]) => rewards.map((r) => (r.quantity ? `${r.itemName} ×${r.quantity}` : r.itemName)).join(', ');

/** The latest run of every source that has run at least once, newest first. */
export function recentRuns(sources: SourceRow[], limit = 8): RecentRun[] {
  return sources
    .flatMap((source) => (source.lastRun ? [{ ...source.lastRun, source }] : []))
    .sort((a, b) => Date.parse(b.startedAt ?? '') - Date.parse(a.startedAt ?? ''))
    .slice(0, limit);
}

export function toDashboardView(d: Schemas['DashboardResponse']): DashboardView {
  const sources = d.sources.map(toSourceRow);
  return {
    liveCodes: d.liveCodes,
    newCodes24h: d.newCodes24h,
    openAlerts: d.openAlerts,
    failingSources: d.failingSources,
    automationHealth: HEALTHS.find((h) => h === d.automationHealth) ?? 'warning',
    review: { pending: d.review.pending, flagged: d.review.flagged, submissions: d.review.submissions },
    badReports24h: Object.entries(d.reports24h).filter(([kind]) => kind !== 'worked').reduce((n, [, v]) => n + v, 0),
    syncRuns24h: { succeeded: d.syncRuns24h['succeeded'] ?? 0, failed: d.syncRuns24h['failed'] ?? 0 },
    reviewQueue: d.reviewQueue.map((c) => ({ id: c.id, code: c.code, gameName: c.gameName ?? c.gameSlug, rewards: rewardText(c.rewards), discoveredAt: c.discoveredAt })),
    sources,
    recentRuns: recentRuns(sources),
    activity: d.recentActivity.map((a) => ({ id: a.id, action: a.action, entityType: a.entityType, entityId: a.entityId, adminEmail: a.adminEmail, createdAt: a.createdAt })),
  };
}

let inFlight: Promise<DashboardView> | null = null;

/** The side nav and the overview ask at the same moment: calls that overlap share one request. */
export function getDashboard(): Promise<DashboardView> {
  inFlight ??= adminApi.GET('/api/v1/admin/dashboard').then((res) => toDashboardView(unwrap(res))).finally(() => { inFlight = null; });
  return inFlight;
}

export async function getSeries(days: number): Promise<SeriesDay[]> {
  const d = unwrap(await adminApi.GET('/api/v1/admin/dashboard/series', { params: { query: { days } } }));
  return d.days.map((x) => ({ date: x.date, codesNew: x.codesNew, codesExpired: x.codesExpired, copies: x.copies, searches: x.searches, redeemClicks: x.redeemClicks }));
}
