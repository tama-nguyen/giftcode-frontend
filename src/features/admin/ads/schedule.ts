import type { ISODateTimeString } from '@astryxdesign/core/DateTimeInput';

export type ScheduleState = 'upcoming' | 'running' | 'ended';
export interface Schedule { startsAt: string | null; endsAt: string | null }

/** Same rule as the public query: live from `startsAt` (included) until `endsAt` (excluded); an empty end is open. */
export function scheduleState({ startsAt, endsAt }: Schedule, now: number = Date.now()): ScheduleState {
  if (endsAt && Date.parse(endsAt) <= now) return 'ended';
  if (startsAt && Date.parse(startsAt) > now) return 'upcoming';
  return 'running';
}

/** The two form fields, as typed in the browser's local time. */
export type ScheduleDraft = { start?: ISODateTimeString; end?: ISODateTimeString };

export const endsBeforeStart = ({ start, end }: ScheduleDraft) => Boolean(start && end && Date.parse(end) <= Date.parse(start));

const toLocal = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16) as ISODateTimeString;
};
/** A saved schedule as form fields. */
export const toDraft = (s?: Schedule): ScheduleDraft => ({ ...(s?.startsAt && { start: toLocal(s.startsAt) }), ...(s?.endsAt && { end: toLocal(s.endsAt) }) });

/** Local form values to the UTC instants the API stores; empty fields are left out. */
export const toSchedule = ({ start, end }: ScheduleDraft): { startsAt?: string; endsAt?: string } => ({
  ...(start && { startsAt: new Date(start).toISOString() }),
  ...(end && { endsAt: new Date(end).toISOString() }),
});
