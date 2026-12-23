import type { CodeReward } from '@/shared/api/admin/codes';
import type { Schemas } from '@/shared/api/types';

/** "Primogem ×60"; the quantity is left out when unknown. */
export const rewardText = (r: Pick<CodeReward, 'itemName' | 'quantity'>) => (r.quantity ? `${r.itemName} ×${r.quantity}` : r.itemName);
export const rewardsText = (rewards: Pick<CodeReward, 'itemName' | 'quantity'>[]) => rewards.map(rewardText).join(', ');

/** "Primogems x60, Mora x100000" -> reward rows (same format the list shows). Unparseable text is kept as a plain item name. */
export function parseRewards(text: string) {
  return text.split(/;|,(?!\d{3}(?!\d))/).map((x) => x.trim()).filter(Boolean).slice(0, 12).map((part) => {
    const m = part.match(/^(.*?)\s*(?:x|×)\s*([\d.,]+)$/i);
    if (m?.[1]) { const n = parseInt(m[2]!.replace(/[.,]/g, ''), 10); return { itemName: m[1].trim().slice(0, 120), quantity: n > 0 ? n : null }; }
    return { itemName: part.slice(0, 120), quantity: null };
  });
}

/** Rewards to save after an edit: an item that keeps its name keeps its translated descriptions. */
export function editedRewards(text: string, before: CodeReward[]): Schemas['RewardRequest'][] {
  return parseRewards(text).map((r) => {
    const old = before.find((b) => b.itemName === r.itemName)?.descriptions;
    return old && Object.keys(old).length ? { ...r, descriptions: { vi: old['vi'] ?? null, en: old['en'] ?? null } } : r;
  });
}

/** A code runs until the end of the chosen day (UTC). */
export const endOfDay = (day: string) => (day ? new Date(`${day}T23:59:59Z`).toISOString() : null);
export const START_STATUSES = ['announced', 'active', 'pending'] as const;
export type StartStatus = (typeof START_STATUSES)[number];
