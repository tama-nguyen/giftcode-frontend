/**
 * The latest page's view, read from and written to the URL:
 * `?q=<text>&status=live|expired|all&sort=newest|expiring&game=<slug>&page=<n>`. Defaults stay out of
 * the URL. The search page uses the same view with `q`.
 */
export type LatestStatus = 'live' | 'expired' | 'all';
export type LatestSort = 'newest' | 'expiring';
export interface LatestQuery { q: string; status: LatestStatus; sort: LatestSort; game: string; page: number }

export const LATEST_PAGE_SIZE = 20;
const MAX_PAGE = 500;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export function parseLatestQuery(sp: Record<string, string | string[] | undefined>): LatestQuery {
  const status = one(sp.status);
  const page = Math.floor(Number(one(sp.page)));
  return {
    q: one(sp.q).trim().slice(0, 80),
    status: status === 'expired' || status === 'all' ? status : 'live',
    sort: one(sp.sort) === 'expiring' ? 'expiring' : 'newest',
    game: one(sp.game).trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 80),
    page: Number.isFinite(page) && page > 1 ? Math.min(page, MAX_PAGE) : 1,
  };
}

/** `?…` without the page (the pager adds it), or '' for the default view. */
export function latestQueryString(q: Omit<LatestQuery, 'page'> & { page?: number }): string {
  const p = new URLSearchParams();
  if (q.q) p.set('q', q.q);
  if (q.status !== 'live') p.set('status', q.status);
  if (q.sort !== 'newest') p.set('sort', q.sort);
  if (q.game) p.set('game', q.game);
  if (q.page && q.page > 1) p.set('page', String(q.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

export const isDefaultLatest = (q: LatestQuery) => !q.q && q.status === 'live' && q.sort === 'newest' && !q.game && q.page === 1;

/** The API's search parameters for one page of this view. */
export const latestApiQuery = (q: LatestQuery) => ({
  q: q.q || undefined, status: q.status, sort: q.sort, gameSlug: q.game || undefined,
  limit: String(LATEST_PAGE_SIZE), offset: String((q.page - 1) * LATEST_PAGE_SIZE),
});
