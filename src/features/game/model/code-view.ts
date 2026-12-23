import type { PublicCode, PublicReward, RewardCategory } from '@/shared/api/contracts/public';
import type { CodeQuery } from './query';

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

const hasRewards = (c: { rewards: PublicReward[] }) => c.rewards.length > 0;

export interface RewardTotals { withReward: number; codeOnly: number }
export function rewardTotals(codes: { rewards: PublicReward[] }[]): RewardTotals {
  const withReward = codes.filter(hasRewards).length;
  return { withReward, codeOnly: codes.length - withReward };
}

/** Codes whose reward is known come first; the order inside each half stays. */
export const rewardsFirst = <T extends { rewards: PublicReward[] }>(codes: T[]): T[] => [...codes.filter(hasRewards), ...codes.filter((c) => !hasRewards(c))];
