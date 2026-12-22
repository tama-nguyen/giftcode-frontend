import type { SearchCode } from '@/shared/api/public/catalog';
import { rowFromPublic, type CodeRowView } from '@/features/site/code-row';
import { dayKey, dayLabel } from '@/lib/format';
import type { Locale, Messages } from '@/lib/i18n';
import type { PublicCode, PublicReward, RewardCategory } from '@/shared/api/contracts/public';
import type { CodeQuery } from './query';

type AnyCode = PublicCode | (SearchCode & Partial<Pick<PublicCode, 'sources' | 'feedback'>>);

/** The date a code is filed under: when it was published, else when it was last checked. */
const filedAt = (c: AnyCode) => c.publishedAt ?? c.lastVerifiedAt;

const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** In-page search and filter over the live codes the game page already has (they are never more than a few dozen). */
export function filterLive(codes: PublicCode[], q: CodeQuery): PublicCode[] {
  const needle = fold(q.q);
  const out = codes.filter((c) =>
    (!needle || fold(c.code).includes(needle) || c.rewards.some((r) => fold(r.itemName).includes(needle)))
    && (!q.cat || c.rewards.some((r) => r.category === q.cat)));
  if (q.sort === 'expiring') {
    const t = (c: PublicCode) => (c.expiresAt ? Date.parse(c.expiresAt) : Number.POSITIVE_INFINITY);
    return [...out].sort((a, b) => t(a) - t(b));
  }
  return out;
}

/** Reward kinds present in a list, in the order of REWARD_CATEGORIES. Empty while the backend sends none. */
export function categoriesIn(codes: { rewards: PublicReward[] }[]): RewardCategory[] {
  const seen = new Set<RewardCategory>();
  for (const c of codes) for (const r of c.rewards) if (r.category) seen.add(r.category);
  return [...seen];
}

export interface CodeRowGroup { key: string; label: string; rows: CodeRowView[] }

/** The same day grouping, as the shared code rows (features/site/code-row) the page renders. */
export function groupRowsByDay(codes: AnyCode[], gameSlug: string, locale: Locale, m: Messages, now = Date.now()): CodeRowGroup[] {
  const groups: CodeRowGroup[] = [];
  for (const c of codes) {
    const at = filedAt(c);
    const key = at ? dayKey(at) : 'unknown';
    let g = groups.at(-1);
    if (!g || g.key !== key) {
      g = { key, label: at ? dayLabel(key, locale, m, now) : m.groupUnknown, rows: [] };
      groups.push(g);
    }
    g.rows.push(rowFromPublic(c, gameSlug, locale, m, now));
  }
  return groups;
}
