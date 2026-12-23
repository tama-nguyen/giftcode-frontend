import type { SpotlightInput, Tracking } from '@/shared/api/admin/site';

/** The same formats the API accepts, so a mistake shows before saving. An empty tracking id turns the tag off. */
export const TRACKING_PATTERNS: Record<keyof Tracking, RegExp> = {
  ga4MeasurementId: /^(G-[A-Z0-9]{4,20})?$/,
  googleAdsId: /^(AW-[0-9]{6,15})?$/,
  googleAdsLabel: /^([A-Za-z0-9_-]{6,40})?$/,
  gtmContainerId: /^(GTM-[A-Z0-9]{4,10})?$/,
};
export const validTrackingId = (key: keyof Tracking, value: string) => TRACKING_PATTERNS[key].test(value.trim());

/** An uploaded file (/media/…) or an https address; empty is for the optional images. */
export const validImageUrl = (value: string) => value.trim() === '' || /^(https:\/\/\S+|\/media\/\S+)$/.test(value.trim());
export const validHttpsUrl = (value: string) => /^https:\/\/\S+$/.test(value.trim());
export const validEmail = (value: string) => value.trim() === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
export const validCtaUrl = (value: string) => value.trim() === '' || /^(https:\/\/\S+|\/\S*)$/.test(value.trim());
export const validSchedule = (startsAt: string | null, endsAt: string | null) => !startsAt || !endsAt || Date.parse(endsAt) > Date.parse(startsAt);

export const validSpotlight = (s: SpotlightInput) =>
  !!s.imageUrl.trim() && validImageUrl(s.imageUrl) && validImageUrl(s.logoUrl) && validCtaUrl(s.ctaUrl) && validSchedule(s.startsAt, s.endsAt);

export type SlideState = 'live' | 'hidden' | 'scheduled' | 'ended';
export function slideState(s: Pick<SpotlightInput, 'enabled' | 'startsAt' | 'endsAt'>, now = Date.now()): SlideState {
  if (!s.enabled) return 'hidden';
  if (s.endsAt && Date.parse(s.endsAt) <= now) return 'ended';
  return s.startsAt && Date.parse(s.startsAt) > now ? 'scheduled' : 'live';
}

/** ISO instant <-> the "YYYY-MM-DDTHH:MM" wall time of this browser that DateTimeInput works with. */
export function isoToLocal(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
export const localToIso = (local: string | undefined) => (local ? new Date(local).toISOString() : null);

/** A copy of the list with the item at `index` moved one place up (-1) or down (+1). */
export function moved<T>(list: T[], index: number, by: -1 | 1): T[] {
  const to = index + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[index], next[to]] = [next[to]!, next[index]!];
  return next;
}
