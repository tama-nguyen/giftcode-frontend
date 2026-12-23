import type { CodeSort } from '@/shared/api/admin/codes';
import { CODE_STATUSES, type CodeStatus } from '@/shared/api/types';

/** The codes screen keeps filters, sort and page in the URL: ?q=&game=&status=&sort=&review=1&page= */
export type Filters = { q: string; gameId: string; status: CodeStatus | 'all'; sort: CodeSort; review: boolean };
export const EMPTY_FILTERS: Filters = { q: '', gameId: '', status: 'all', sort: 'newest', review: false };
const SORTS: readonly string[] = ['newest', 'expiring', 'review'];

export const readPage = (p: URLSearchParams) => Math.max(1, Math.trunc(Number(p.get('page'))) || 1);

export function readFilters(p: URLSearchParams): Filters {
  const status = p.get('status') ?? '';
  const sort = p.get('sort') ?? '';
  const game = p.get('game') ?? '';
  return {
    q: (p.get('q') ?? '').slice(0, 80),
    gameId: /^[1-9]\d{0,17}$/.test(game) ? game : '',
    status: (CODE_STATUSES as readonly string[]).includes(status) ? (status as CodeStatus) : 'all',
    sort: SORTS.includes(sort) ? (sort as CodeSort) : 'newest',
    review: p.get('review') === '1',
  };
}

/** "?a=b" for the filters and page, or "" when everything is default. */
export function filtersSearch(f: Filters, page = 1): string {
  const s = new URLSearchParams({
    ...(f.q && { q: f.q }), ...(f.gameId && { game: f.gameId }), ...(f.status !== 'all' && { status: f.status }),
    ...(f.sort !== 'newest' && { sort: f.sort }), ...(f.review && { review: '1' }), ...(page > 1 && { page: String(page) }),
  }).toString();
  return s ? `?${s}` : '';
}

/** Changes the URL without a navigation; useSearchParams follows. */
export const replaceSearch = (search: string) => window.history.replaceState(null, '', `${window.location.pathname}${search}`);
