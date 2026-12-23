/**
 * When the sponsor card may appear (docs/plans/16): from the third copy of a day, once a day, and not for a
 * week after the visitor closed it. Kept in this browser only; without storage the card never appears.
 */
export interface CopyCount { day: string; copies: number; shownOn: string | null; closedAt: number | null }

export const COPIES_BEFORE_CARD = 3;
const QUIET_AFTER_CLOSE_MS = 7 * 86_400_000;
const KEY = 'copies';
const EMPTY: CopyCount = { day: '', copies: 0, shownOn: null, closedAt: null };

const dayOf = (now: Date) => `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

export function addCopy(c: CopyCount, now: Date): CopyCount {
  const day = dayOf(now);
  return { ...c, day, copies: c.day === day ? c.copies + 1 : 1 };
}

export function isDue(c: CopyCount, now: Date): boolean {
  const day = dayOf(now);
  return c.day === day && c.copies >= COPIES_BEFORE_CARD && c.shownOn !== day
    && (c.closedAt === null || now.getTime() - c.closedAt >= QUIET_AFTER_CLOSE_MS);
}

/** Whatever the browser holds, checked: an old or edited value counts as none. */
export function parseCount(raw: string | null): CopyCount {
  try {
    const v = JSON.parse(raw ?? '') as Partial<CopyCount> | null;
    if (!v || typeof v.day !== 'string' || typeof v.copies !== 'number') return EMPTY;
    return { day: v.day, copies: v.copies, shownOn: typeof v.shownOn === 'string' ? v.shownOn : null, closedAt: typeof v.closedAt === 'number' ? v.closedAt : null };
  } catch { return EMPTY; }
}

/** Reads, changes and stores the count; `null` when the browser refuses storage. */
function update(change: (c: CopyCount) => CopyCount): CopyCount | null {
  try {
    const next = change(parseCount(localStorage.getItem(KEY)));
    localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  } catch { return null; }
}

const COPIED = 'code:copied';

/** After a copy that worked, on any page. */
export function countCopy() {
  if (update((c) => addCopy(c, new Date()))) window.dispatchEvent(new Event(COPIED));
}

/** Calls back when a copy makes the card due, and remembers that it was shown today. */
export function onCardDue(show: () => void) {
  const check = () => {
    const now = new Date();
    let due = false;
    const stored = update((c) => { due = isDue(c, now); return due ? { ...c, shownOn: dayOf(now) } : c; });
    if (stored && due) show();
  };
  window.addEventListener(COPIED, check);
  return () => window.removeEventListener(COPIED, check);
}

export const rememberClosed = () => { update((c) => ({ ...c, closedAt: Date.now() })); };
