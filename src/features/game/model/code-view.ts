import type { SearchCode } from '@/shared/api/public/catalog';
import { dayKey, dayLabel, expiryText, isFresh, timeAgo, workedShare, type ExpiryTone } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { PublicCode, PublicReward, PublicSource, RewardCategory } from '@/shared/api/contracts/public';
import type { CodeQuery } from './query';

/**
 * What one code card shows, with every time-dependent word worked out on the server. The client
 * never formats a date, so server HTML and hydration always agree.
 */
export interface CodeCardView {
  id: string;
  code: string;
  status: string;
  live: boolean;
  isNew: boolean;
  rewards: { name: string; qty: string | null; category: RewardCategory | null; iconUrl: string | null }[];
  posted: { iso: string; text: string } | null;
  verified: { iso: string; text: string } | null;
  expiry: { text: string; tone: ExpiryTone; iso: string | null };
  source: { label: string; url: string | null; reliability: PublicSource['reliability'] } | null;
  worked: { pct: number; n: number } | null;
  region: string | null;
}

export interface CodeGroup { key: string; label: string; items: CodeCardView[] }

type AnyCode = PublicCode | (SearchCode & Partial<Pick<PublicCode, 'sources' | 'feedback'>>);

const reward = (r: PublicReward, locale: Locale) => ({ name: r.itemName, qty: r.quantity ? `×${r.quantity.toLocaleString(locale)}` : null, category: r.category ?? null, iconUrl: r.iconUrl ?? null });

export function toCardView(c: AnyCode, locale: Locale, m: Messages, now = Date.now()): CodeCardView {
  const live = c.status !== 'EXPIRED';
  const src = c.sources?.[0];
  return {
    id: c.id,
    code: c.code,
    status: c.status,
    live,
    isNew: live && isFresh(c.publishedAt, now),
    rewards: c.rewards.map((r) => reward(r, locale)),
    posted: c.publishedAt ? { iso: c.publishedAt, text: fill(m.postedAgo, { time: timeAgo(c.publishedAt, m, now) }) } : null,
    verified: c.lastVerifiedAt ? { iso: c.lastVerifiedAt, text: `${m.lastChecked} ${timeAgo(c.lastVerifiedAt, m, now)}` } : null,
    expiry: { ...expiryText(c.expiresAt, locale, m, now), iso: c.expiresAt },
    source: src ? { label: src.label, url: src.url, reliability: src.reliability ?? null } : null,
    worked: live ? workedShare(c.feedback) : null,
    region: c.regionScope && c.regionScope !== 'global' ? c.regionScope.toUpperCase() : null,
  };
}

/** The date a code is filed under: when it was published, else when it was last checked. */
const filedAt = (c: AnyCode) => c.publishedAt ?? c.lastVerifiedAt;

/** Groups keep the list's order: a new heading starts whenever the Vietnam calendar day changes. */
export function groupByDay(codes: AnyCode[], locale: Locale, m: Messages, now = Date.now()): CodeGroup[] {
  const groups: CodeGroup[] = [];
  for (const c of codes) {
    const at = filedAt(c);
    const key = at ? dayKey(at) : 'unknown';
    let g = groups.at(-1);
    if (!g || g.key !== key) {
      g = { key, label: at ? dayLabel(key, locale, m, now) : m.groupUnknown, items: [] };
      groups.push(g);
    }
    g.items.push(toCardView(c, locale, m, now));
  }
  return groups;
}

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
