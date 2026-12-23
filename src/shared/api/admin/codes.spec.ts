import { describe, expect, it } from 'vitest';
import type { Schemas } from '../types';
import { codesExportHref, codesQuery, toCodeDetail, toCodeRow } from './codes';

const code: Schemas['AdminCodeDetailResponse'] = {
  id: '812', gameId: '1', gameSlug: 'genshin-impact', gameName: null, code: 'SPRING2027', status: 'pending', regionScope: 'global', platformScope: 'all', serverScope: 'all',
  minRequirements: null, adminNotes: null, expiresAt: null, discoveredAt: '2026-12-20T10:00:00Z', publishedAt: null, lastVerifiedAt: null, confidenceScore: 30, needsReview: false,
  rewards: [{ id: '1', itemName: 'Primogem', quantity: 60, descriptions: {}, itemId: null, itemKey: null, category: null, rarity: null, iconUrl: null }], sourceCount: 1,
  sources: [{ id: '2', sourceId: null, sourceName: null, sourceUrl: 'https://example.com', reliability: null, seenAt: '2026-12-20T10:00:00Z' }],
  history: [{ id: '3', fromStatus: null, toStatus: 'pending', reason: 'created', actorType: 'admin', createdAt: null }],
  feedback: { worked: 12 },
};

describe('toCodeRow', () => {
  it('falls back to the slug when the game has no name', () => expect(toCodeRow(code).gameName).toBe('genshin-impact'));
  it('keeps the score a number and rewards a list', () => {
    const row = toCodeRow(code);
    expect(row.confidenceScore).toBe(30);
    expect(row.rewards).toEqual([{ id: '1', itemName: 'Primogem', quantity: 60, descriptions: {} }]);
  });
  it('maps the detail lists', () => {
    const detail = toCodeDetail(code);
    expect(detail.sources[0]?.sourceUrl).toBe('https://example.com');
    expect(detail.history[0]?.toStatus).toBe('pending');
    expect(detail.feedback).toEqual({ worked: 12 });
  });
});

describe('codesQuery', () => {
  it('sends statuses as a list and leaves empty filters out', () => expect(codesQuery({ status: ['pending', 'announced'], q: '', gameId: '' })).toEqual({ page: 1, pageSize: 20, sort: '-discoveredAt', status: ['pending', 'announced'] }));
  it('maps the sort names', () => {
    expect(codesQuery({ sort: 'newest' }).sort).toBe('-discoveredAt');
    expect(codesQuery({ sort: 'expiring' }).sort).toBe('expiresAt');
    expect(codesQuery({ sort: 'review', needsReview: true, page: 2 })).toMatchObject({ sort: 'review', needsReview: true, page: 2 });
  });
});

describe('codesExportHref', () => {
  it('carries the list filters without paging', () => {
    expect(codesExportHref({})).toBe('/admin-api/codes/export?sort=-discoveredAt');
    const href = codesExportHref({ gameId: '7', status: ['active', 'expired'], q: 'gen', page: 3 });
    expect(href).toBe('/admin-api/codes/export?sort=-discoveredAt&q=gen&gameId=7&status=active&status=expired');
  });
});
