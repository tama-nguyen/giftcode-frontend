import type { Placement, PlacementMove } from '@/shared/api/contracts/admin';
import { SLOTS, slotOf, type Slot } from './ad-slots';

export const isIn = (p: Placement, slot: Slot) => p.slotKey === slot.key && p.pageType === slot.page;
/** Banners in a slot the public pages no longer have. They never show until they are moved. */
export const unplaced = (items: Placement[]) => items.filter((p) => !SLOTS.some((s) => isIn(p, s)));

/** The banner that would trade places: one per slot and language. */
export const occupant = (items: Placement[], banner: Placement, slot: Slot) => items.find((p) => p.id !== banner.id && isIn(p, slot) && p.locale === banner.locale) ?? null;

const NO_ADSENSE = 'Ô này hiện sau khi bấm nút nên không nhận AdSense.';
/** Why the banner cannot go into the slot, or null. The API checks the same rules. */
export function refusal(items: Placement[], banner: Placement, slot: Slot): string | null {
  if (isIn(banner, slot)) return 'Banner đang ở ô này.';
  if (slot.partnerOnly && banner.provider === 'adsense') return NO_ADSENSE;
  const other = occupant(items, banner, slot);
  if (!other) return null;
  const from = slotOf(banner.slotKey);
  if (!from || !isIn(banner, from)) return 'Ô này đã có banner, và chỗ cũ không còn dùng nên không đổi chỗ được.';
  return from.partnerOnly && other.provider === 'adsense' ? 'Banner đang ở ô này là AdSense, không đổi sang ô sau khi chép được.' : null;
}

/** What a slot says while a banner is dragged; `away` is that banner unless it already lives here. */
export function dropHint(items: Placement[], dragged: Placement | null, slot: Slot): { away: Placement | null; why: string | null; text: string } {
  const away = dragged && !isIn(dragged, slot) ? dragged : null;
  const why = away && refusal(items, away, slot);
  return { away, why, text: why ?? (away && occupant(items, away, slot) ? 'Thả để đổi chỗ hai banner' : 'Thả vào đây') };
}

export const moveTo = (items: Placement[], banner: Placement, slot: Slot): PlacementMove => ({ pageType: slot.page, slotKey: slot.key, swapWithId: occupant(items, banner, slot)?.id ?? null });

/** The list as it will be, shown while the API answers. */
export const applyMove = (items: Placement[], banner: Placement, move: PlacementMove): Placement[] =>
  items.map((p) => {
    if (p.id === banner.id) return { ...p, pageType: move.pageType, slotKey: move.slotKey };
    return p.id === move.swapWithId ? { ...p, pageType: banner.pageType, slotKey: banner.slotKey } : p;
  });
