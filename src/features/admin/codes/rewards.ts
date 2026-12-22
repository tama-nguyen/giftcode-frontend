import type { CodeStatus } from '@/shared/api/contracts/admin';

/** "Primogems x60, Mora x100000" -> reward rows (same format the list shows). Unparseable text is kept as a plain item name. */
export function parseRewards(text: string) {
  return text.split(/;|,(?!\d{3}(?!\d))/).map((x) => x.trim()).filter(Boolean).slice(0, 12).map((part) => {
    const m = part.match(/^(.*?)\s*(?:x|×)\s*([\d.,]+)$/i);
    if (m?.[1]) { const n = parseInt(m[2]!.replace(/[.,]/g, ''), 10); return { itemName: m[1].trim().slice(0, 120), quantity: n > 0 ? n : null }; }
    return { itemName: part.slice(0, 120), quantity: null };
  });
}

/** A code runs until the end of the chosen day (UTC). */
export const endOfDay = (day: string) => (day ? new Date(`${day}T23:59:59Z`).toISOString() : null);
export const START_STATUSES: CodeStatus[] = ['ANNOUNCED', 'ACTIVE', 'PENDING'];
