import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

export interface Analytics {
  days: number;
  games: { slug: string; name: string; copies: number; redeems: number }[];
  searchesWithoutResults: { query: string; n: number }[];
}

export const toAnalytics = (d: Schemas['AnalyticsResponse']): Analytics => ({
  days: d.days,
  games: d.games.map((g) => ({ slug: g.slug, name: g.name, copies: g.copies, redeems: g.redeems })),
  searchesWithoutResults: d.searchesWithoutResults.map((s) => ({ query: s.query, n: s.n })),
});

export async function getAnalytics(days: number): Promise<Analytics> {
  return toAnalytics(unwrap(await adminApi.GET('/api/v1/admin/analytics', { params: { query: { days } } })));
}
