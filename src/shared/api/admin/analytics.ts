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

/** Page views of the public site: a visitor is one hashed address on one day (see backend TrackPageView). */
export interface Visits {
  days: number;
  views: number;
  visitors: number;
  /** One entry per UTC day, oldest first; `date` is YYYY-MM-DD. */
  perDay: { date: string; views: number; visitors: number }[];
  /** ISO 3166-1 alpha-2, most visitors first. */
  countries: { country: string; visitors: number; views: number }[];
  /** Views left out of every figure above: servers passing for browsers, outdated browsers. */
  botViews: number;
}

export const toVisits = (d: Schemas['VisitsResponse']): Visits => ({
  days: d.days, views: d.views, visitors: d.visitors,
  perDay: d.perDay.map((x) => ({ date: x.day, views: x.views, visitors: x.visitors })),
  countries: d.countries.map((c) => ({ country: c.country, visitors: c.visitors, views: c.views })),
  botViews: d.botViews,
});

export async function getVisits(days: number): Promise<Visits> {
  return toVisits(unwrap(await adminApi.GET('/api/v1/admin/analytics/visits', { params: { query: { days } } })));
}
