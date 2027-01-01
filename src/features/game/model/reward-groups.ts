import type { PublicReward } from '@/shared/api/contracts/public';

export interface RewardGroup { name: string; count: number; anchor: string }

const MAX_GROUPS = 8;

/** "Reset chỉ số" → "reset-chi-so"; letters of any script survive. */
export const anchorOf = (name: string) =>
  name.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');

/** The live codes grouped by reward item, the items with the most codes first. A code counts once per item. */
export function rewardGroups(codes: { rewards: PublicReward[] }[]): RewardGroup[] {
  const counts = new Map<string, number>();
  for (const c of codes) for (const name of new Set(c.rewards.map((r) => r.itemName))) counts.set(name, (counts.get(name) ?? 0) + 1);
  const used = new Map<string, number>();
  return [...counts]
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .slice(0, MAX_GROUPS)
    .map(([name, count]) => {
      const base = `reward-${anchorOf(name)}`;
      const seen = (used.get(base) ?? 0) + 1;
      used.set(base, seen);
      return { name, count, anchor: seen > 1 ? `${base}-${seen}` : base };
    });
}
