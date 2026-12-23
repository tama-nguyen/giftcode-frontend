import { describe, expect, it } from 'vitest';
import type { Schemas } from '../types';
import fixture from './__fixtures__/dashboard.json';
import { toRunRow, toSourceRow } from './sources';

const sources = (fixture as unknown as Schemas['DashboardResponse']).sources;

describe('source adapters', () => {
  it('keeps the game names and the stored config', () => {
    const row = sources.map(toSourceRow).find((s) => s.games.length)!;
    expect(row.games[0]?.name).toBeTruthy();
    expect(row.config).toBeTypeOf('object');
  });
  it('maps run counts as numbers', () => {
    const r = toRunRow({ id: '1', sourceId: '2', status: 'failed', trigger: 'schedule', startedAt: null, finishedAt: null, itemsFetched: 3, codesFound: 2, codesNew: 1, codesUpdated: 0, errorCode: 'timeout', errorDetail: 'slow' });
    expect(r.codesNew).toBe(1);
  });
});
