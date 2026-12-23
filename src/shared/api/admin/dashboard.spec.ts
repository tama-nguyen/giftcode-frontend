import { describe, expect, it } from 'vitest';
import type { Schemas } from '../types';
import fixture from './__fixtures__/dashboard.json';
import { recentRuns, toDashboardView } from './dashboard';
import { toSourceRow } from './sources';

const api = fixture as unknown as Schemas['DashboardResponse'];
const run = (id: string, startedAt: string): Schemas['SyncRunResponse'] => ({ id, sourceId: '1', status: 'succeeded', trigger: 'manual', startedAt, finishedAt: null, itemsFetched: 2, codesFound: 2, codesNew: 1, codesUpdated: 0, errorCode: null, errorDetail: null });

describe('toDashboardView', () => {
  it('counts every report except "worked"', () => {
    expect(toDashboardView({ ...api, reports24h: { worked: 21, expired: 7, invalid: 3 } }).badReports24h).toBe(10);
  });
  it('keeps the review queue rows and source game names', () => {
    const view = toDashboardView(api);
    expect(view.reviewQueue[0]?.code).toBe(api.reviewQueue[0]?.code);
    expect(view.sources.find((s) => s.games.length)?.games[0]?.name).toBeTruthy();
  });
});

describe('recentRuns', () => {
  it('drops sources that never ran, sorts newest first and keeps at most 8', () => {
    const base = api.sources[0]!;
    const sources = [toSourceRow({ ...base, lastRun: null }), ...Array.from({ length: 10 }, (_, i) => toSourceRow({ ...base, lastRun: run(String(i), `2026-12-${String(i + 1).padStart(2, '0')}T00:00:00Z`) }))];
    expect(recentRuns(sources).map((r) => r.id)).toEqual(['9', '8', '7', '6', '5', '4', '3', '2']);
  });
});
