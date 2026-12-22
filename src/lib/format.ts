import type { Locale } from '@/shared/api/contracts/locale';

/** Dates are formatted in UTC so the server HTML and the browser always agree. */
export const formatDate = (iso: string, locale: Locale) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(iso));

export function daysUntil(iso: string | null, now = Date.now()): number | null {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - now) / 86_400_000);
}

export const formatRewards = (rewards: { itemName: string; quantity: number | null }[], locale: Locale) =>
  rewards.map((r) => (r.quantity ? `${r.itemName} x${r.quantity.toLocaleString(locale)}` : r.itemName)).join(', ');

/** "2 giờ trước" from a message set; past times only (a future time reads as "just now"). */
export function timeAgo(iso: string, m: { justNow: string; minutesAgo: string; hoursAgo: string; daysAgo: string }, now = Date.now()): string {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  const put = (t: string, n: number) => t.replace('{n}', String(n));
  if (s < 60) return m.justNow;
  if (s < 3600) return put(m.minutesAgo, Math.floor(s / 60));
  if (s < 86400) return put(m.hoursAgo, Math.floor(s / 3600));
  return put(m.daysAgo, Math.floor(s / 86400));
}

/** Published within the last day: gets the "Mới" mark. */
export const isFresh = (iso: string | null | undefined, now = Date.now(), hours = 24) => !!iso && now - new Date(iso).getTime() < hours * 3_600_000;

export type ExpiryLevel = 'ok' | 'soon' | 'urgent' | 'over';
/** Share of the code's life still left (0..1) and how urgent that is. Needs both ends; null when either is unknown. */
export function expiryProgress(publishedIso: string | null | undefined, expiresIso: string | null, now = Date.now()): { left: number; level: ExpiryLevel } | null {
  if (!expiresIso || !publishedIso) return null;
  const start = new Date(publishedIso).getTime(), end = new Date(expiresIso).getTime();
  if (!(end > start)) return null;
  const left = Math.min(1, Math.max(0, (end - now) / (end - start)));
  const hours = (end - now) / 3_600_000;
  return { left, level: hours <= 0 ? 'over' : hours <= 24 ? 'urgent' : hours <= 72 ? 'soon' : 'ok' };
}

/** "tháng 12/2026" or "December 2026" for titles, from a real content date only. */
export function monthYear(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (locale === 'vi') return `tháng ${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`;
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

/** Share of players who said a code worked, once enough of them voted to mean something. */
export function workedShare(f: { worked: number; failed: number } | undefined, min = 3): { pct: number; n: number } | null {
  if (!f) return null;
  const n = f.worked + f.failed;
  return n >= min ? { pct: Math.round((f.worked / n) * 100), n } : null;
}

/** Day groups and "today" follow Vietnam time for every visitor, so the server HTML is the same for all of them. */
export const SITE_TZ = 'Asia/Ho_Chi_Minh';
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: SITE_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

/** "2026-12-20": the calendar day of an instant in Vietnam time. */
export const dayKey = (iso: string | Date) => dayFmt.format(typeof iso === 'string' ? new Date(iso) : iso);

/** "Hôm nay", "Hôm qua", else "20/12/2026" (vi) or "Dec 20, 2026" (en). */
export function dayLabel(key: string, locale: Locale, m: { groupToday: string; groupYesterday: string }, now = Date.now()): string {
  if (key === dayKey(new Date(now))) return m.groupToday;
  if (key === dayKey(new Date(now - 86_400_000))) return m.groupYesterday;
  const [y, mo, d] = key.split('-');
  if (locale === 'vi') return `${d}/${mo}/${y}`;
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${key}T00:00:00Z`));
}

export type ExpiryTone = 'none' | 'ok' | 'soon' | 'urgent' | 'over';
type ExpiryWords = { noExpiryKnown: string; expiresIn: string; expiresLeftHours: string; expiresLeftDays: string; expiredOn: string };

/** "Hết hạn sau 2 ngày" with how urgent it is; "Chưa rõ hạn dùng" when the expiry is unknown; "Hết hạn 20 thg 12" once past. */
export function expiryText(iso: string | null, locale: Locale, m: ExpiryWords, now = Date.now()): { text: string; tone: ExpiryTone } {
  if (!iso) return { text: m.noExpiryKnown, tone: 'none' };
  const hours = (new Date(iso).getTime() - now) / 3_600_000;
  if (hours <= 0) return { text: m.expiredOn.replace('{date}', formatDate(iso, locale)), tone: 'over' };
  const when = hours < 48 ? m.expiresLeftHours.replace('{n}', String(Math.max(1, Math.floor(hours)))) : m.expiresLeftDays.replace('{n}', String(Math.floor(hours / 24)));
  return { text: m.expiresIn.replace('{when}', when), tone: hours <= 24 ? 'urgent' : hours <= 72 ? 'soon' : 'ok' };
}
