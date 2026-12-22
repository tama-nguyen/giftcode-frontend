import type { PublicGameCard } from '@/shared/api/contracts/public';

export type GameSort = 'popular' | 'updated' | 'alpha';
export interface GamesQuery { q: string; platform: string; category: string; sort: GameSort; page: number }
export const GAMES_PAGE = 24;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const slugish = (v: string) => (/^[a-z0-9-]{1,60}$/.test(v) ? v : '');

export function parseGamesQuery(sp: Record<string, string | string[] | undefined>): GamesQuery {
  const sort = one(sp.sort);
  const page = Number.parseInt(one(sp.page), 10);
  return {
    q: one(sp.q).trim().slice(0, 80),
    platform: slugish(one(sp.platform)),
    category: slugish(one(sp.category)),
    sort: sort === 'updated' || sort === 'alpha' ? sort : 'popular',
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 200) : 1,
  };
}

export function gamesQueryString(q: GamesQuery): string {
  const p = new URLSearchParams();
  if (q.q) p.set('q', q.q);
  if (q.platform) p.set('platform', q.platform);
  if (q.category) p.set('category', q.category);
  if (q.sort !== 'popular') p.set('sort', q.sort);
  if (q.page > 1) p.set('page', String(q.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

export const isGamesVariant = (q: GamesQuery) => gamesQueryString(q) !== '';

const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/gi, 'd').toLowerCase();

/**
 * Filters, sorts and pages the published games on the server. The list arrives in popularity order
 * from the API, so "popular" keeps it as it is.
 */
export function selectGames(games: PublicGameCard[], q: GamesQuery): { items: PublicGameCard[]; total: number } {
  const term = fold(q.q);
  const hits = games.filter((g) =>
    (!term || fold(`${g.name} ${g.developer ?? ''}`).includes(term))
    && (!q.platform || g.platforms.includes(q.platform))
    && (!q.category || (g.categories ?? []).some((c) => c.slug === q.category)));
  const sorted = q.sort === 'alpha' ? [...hits].sort((a, b) => a.name.localeCompare(b.name))
    : q.sort === 'updated' ? [...hits].sort((a, b) => Date.parse(b.contentUpdatedAt) - Date.parse(a.contentUpdatedAt))
      : hits;
  return { items: sorted.slice((q.page - 1) * GAMES_PAGE, q.page * GAMES_PAGE), total: hits.length };
}

/** Filter options that lead to at least one game, with names in the page language. */
export function optionsFrom(games: PublicGameCard[], platformName: (s: string) => string) {
  const platforms = [...new Set(games.flatMap((g) => g.platforms))].sort().map((slug) => ({ value: slug, label: platformName(slug) }));
  const cats = new Map<string, string>();
  for (const g of games) for (const c of g.categories ?? []) cats.set(c.slug, c.name);
  const categories = [...cats].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
  return { platforms, categories };
}
