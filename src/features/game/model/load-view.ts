import { listCodes, type SearchCode } from '@/shared/api/public/catalog';
import type { PublicCode, PublicGameDetail } from '@/shared/api/contracts/public';
import type { Locale } from '@/lib/i18n';
import { filterLive, rewardsFirst, rewardTotals, type RewardTotals } from './code-view';
import { CODE_PAGE, type CodeQuery } from './query';

export type ListedCode = PublicCode | (SearchCode & Partial<Pick<PublicCode, 'sources' | 'feedback'>>);
/** `totals` is null for the tabs the API pages: it does not count rewards. */
export interface CodeListView { items: ListedCode[]; total: number; pageSize: number; totals: RewardTotals | null }

/** The codes for the current view: live codes come with the game; expired and all are paged by the API. */
export async function loadView(g: PublicGameDetail, query: CodeQuery, locale: Locale): Promise<CodeListView> {
  if (query.status === 'live') {
    // ordered before it is cut into pages, so page 2 never starts with a better code than page 1 ended with
    const all = rewardsFirst(filterLive(g.codes.live, query));
    return { items: all.slice((query.page - 1) * CODE_PAGE, query.page * CODE_PAGE), total: all.length, pageSize: CODE_PAGE, totals: rewardTotals(all) };
  }
  const res = await listCodes(locale, { gameSlug: g.slug, status: query.status, q: query.q, sort: query.sort, page: query.page, pageSize: CODE_PAGE });
  // the game payload knows sources and votes for the codes it carries; reuse them where the ids match
  const known = new Map([...g.codes.live, ...g.codes.expired].map((c) => [c.id, c]));
  const items = res.items.map((c) => ({ ...c, sources: known.get(c.id)?.sources, feedback: known.get(c.id)?.feedback }));
  return { items, total: res.total, pageSize: CODE_PAGE, totals: null };
}

/** Tab counts. Live is free; the other two are one tiny cached call each. */
export async function countFor(slug: string, status: 'expired' | 'all', locale: Locale): Promise<number | null> {
  const r = await listCodes(locale, { gameSlug: slug, status, sort: 'newest', page: 1, pageSize: 1 }).catch(() => null);
  return r?.total ?? null;
}
