import { isRewardCategory, type RewardCategory } from '@/shared/api/contracts/public';

export type CodeStatusTab = 'live' | 'expired' | 'all';
export type CodeSort = 'newest' | 'expiring';

/** Everything the code list shows lives in the URL, so back/forward and shared links land on the same view. */
export interface CodeQuery { status: CodeStatusTab; q: string; sort: CodeSort; cat: RewardCategory | null; page: number }

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export function parseCodeQuery(sp: Record<string, string | string[] | undefined>): CodeQuery {
  const status = one(sp.status);
  const cat = one(sp.cat);
  const page = Number.parseInt(one(sp.page), 10);
  return {
    status: status === 'expired' || status === 'all' ? status : 'live',
    q: one(sp.q).trim().slice(0, 80),
    sort: one(sp.sort) === 'expiring' ? 'expiring' : 'newest',
    cat: isRewardCategory(cat) ? cat : null,
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 500) : 1,
  };
}

/** Query string for a view, leaving defaults out so the plain page keeps the plain URL. */
export function codeQueryString(q: CodeQuery): string {
  const p = new URLSearchParams();
  if (q.status !== 'live') p.set('status', q.status);
  if (q.q) p.set('q', q.q);
  if (q.sort !== 'newest') p.set('sort', q.sort);
  if (q.cat) p.set('cat', q.cat);
  if (q.page > 1) p.set('page', String(q.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** A filtered or paged view is a variant of the game page: kept out of the index, links still followed. */
export const isVariant = (q: CodeQuery) => q.status !== 'live' || !!q.q || q.sort !== 'newest' || !!q.cat || q.page > 1;

/** Live codes are few: one page up to this many. Expired and all are paged by the API. */
export const LIVE_PAGE = 50;
export const ARCHIVE_PAGE = 20;
