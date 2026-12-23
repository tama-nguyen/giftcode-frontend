import type { Reliability, SourceHealth } from '../contracts/admin';
import type { Page, Schemas } from '../types';
import { adminApi, unwrap } from './http';

export type SourceType = Schemas['SourceResponse']['type'];
export type RunStatus = Schemas['SyncRunResponse']['status'];
export type RunTrigger = Schemas['SyncRunResponse']['trigger'];
export interface SourceGame { id: string; name: string; slug: string }

export interface RunRow {
  id: string; sourceId: string; status: RunStatus; trigger: RunTrigger; startedAt: string | null; finishedAt: string | null;
  itemsFetched: number; codesFound: number; codesNew: number; codesUpdated: number; errorCode: string | null; errorDetail: string | null;
}
export interface FailedRun extends RunRow { sourceName: string }
export interface RunFailure { id: string; stage: string; message: string; sample: string | null; createdAt: string | null }

export interface SourceRow {
  id: string; type: SourceType; name: string; reliability: Reliability; enabled: boolean; health: SourceHealth;
  syncIntervalMinutes: number; nextRunAt: string | null; lastSuccessAt: string | null; consecutiveFailures: number; zeroCodeRuns: number;
  pausedReason: string | null; catalogKey: string | null; catalogManaged: boolean; config: Record<string, unknown>; games: SourceGame[]; lastRun: RunRow | null;
}
export interface SourceList { supportedTypes: string[]; items: SourceRow[] }

export const toRunRow = (r: Schemas['SyncRunResponse']): RunRow => ({
  id: r.id, sourceId: r.sourceId, status: r.status, trigger: r.trigger, startedAt: r.startedAt, finishedAt: r.finishedAt,
  itemsFetched: r.itemsFetched, codesFound: r.codesFound, codesNew: r.codesNew, codesUpdated: r.codesUpdated, errorCode: r.errorCode, errorDetail: r.errorDetail,
});

export const toSourceRow = (s: Schemas['SourceResponse']): SourceRow => ({
  id: s.id, type: s.type, name: s.name, reliability: s.reliability, enabled: s.enabled, health: s.health as SourceHealth,
  syncIntervalMinutes: s.syncIntervalMinutes, nextRunAt: s.nextRunAt, lastSuccessAt: s.lastSuccessAt, consecutiveFailures: s.consecutiveFailures, zeroCodeRuns: s.zeroCodeRuns,
  pausedReason: s.pausedReason, catalogKey: s.catalogKey, catalogManaged: s.catalogManaged, config: s.config,
  games: s.games.map((g) => ({ id: g.id, name: g.name, slug: g.slug })), lastRun: s.lastRun ? toRunRow(s.lastRun) : null,
});

export async function listSources(): Promise<SourceList> {
  const d = unwrap(await adminApi.GET('/api/v1/admin/sources'));
  return { supportedTypes: d.supportedTypes, items: d.items.map(toSourceRow) };
}

/** The per-game hints are only on the detail; the list carries the games alone. */
export async function getSourceHints(id: string): Promise<Map<string, string | null>> {
  const d = unwrap(await adminApi.GET('/api/v1/admin/sources/{source_id}', { params: { path: { source_id: id } } }));
  return new Map(d.links.map((l) => [l.gameId, l.gameHint]));
}

export async function createSource(body: Schemas['CreateSourceRequest']): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/sources', { body }));
}

export async function updateSource(id: string, body: Schemas['UpdateSourceRequest']): Promise<void> {
  unwrap(await adminApi.PATCH('/api/v1/admin/sources/{source_id}', { params: { path: { source_id: id } }, body }));
}

export async function syncSourceNow(id: string): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/sources/{source_id}/actions/sync', { params: { path: { source_id: id } } }));
}

export async function listRuns(sourceId: string, page = 1, pageSize = 30): Promise<Page<RunRow>> {
  const d = unwrap(await adminApi.GET('/api/v1/admin/sources/{source_id}/runs', { params: { path: { source_id: sourceId }, query: { page, pageSize } } }));
  return { ...d, items: d.items.map(toRunRow) };
}

export async function listFailedRuns(page = 1, pageSize = 10): Promise<Page<FailedRun>> {
  const d = unwrap(await adminApi.GET('/api/v1/admin/sync-runs', { params: { query: { status: 'failed', page, pageSize } } }));
  return { ...d, items: d.items.map((r) => ({ ...toRunRow(r), sourceName: r.sourceName })) };
}

export async function listRunFailures(runId: string): Promise<Page<RunFailure>> {
  const d = unwrap(await adminApi.GET('/api/v1/admin/sync-runs/{run_id}/failures', { params: { path: { run_id: runId } } }));
  return { ...d, items: d.items.map((f) => ({ id: f.id, stage: f.stage, message: f.message, sample: f.sample, createdAt: f.createdAt })) };
}

export async function retryRun(runId: string): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/sync-runs/{run_id}/actions/retry', { params: { path: { run_id: runId } } }));
}
