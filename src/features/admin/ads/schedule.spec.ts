import { describe, expect, it } from 'vitest';
import type { ISODateTimeString } from '@astryxdesign/core/DateTimeInput';
import { endsBeforeStart, scheduleState, toSchedule } from './schedule';

const at = (v: string) => v as ISODateTimeString;

const now = Date.parse('2026-12-23T12:00:00Z');

describe('ad schedule', () => {
  it('reads the state from the two instants', () => {
    expect(scheduleState({ startsAt: null, endsAt: null }, now)).toBe('running');
    expect(scheduleState({ startsAt: '2026-12-24T00:00:00Z', endsAt: null }, now)).toBe('upcoming');
    expect(scheduleState({ startsAt: '2026-12-01T00:00:00Z', endsAt: '2026-12-31T00:00:00Z' }, now)).toBe('running');
    expect(scheduleState({ startsAt: null, endsAt: '2026-12-23T12:00:00Z' }, now)).toBe('ended');
    expect(scheduleState({ startsAt: '2026-12-23T12:00:00Z', endsAt: null }, now)).toBe('running');
  });

  it('rejects an end that is not after the start', () => {
    expect(endsBeforeStart({ start: at('2026-12-24T10:00'), end: at('2026-12-24T10:00') })).toBe(true);
    expect(endsBeforeStart({ start: at('2026-12-24T10:00'), end: at('2026-12-24T09:00') })).toBe(true);
    expect(endsBeforeStart({ start: at('2026-12-24T10:00'), end: at('2026-12-25T10:00') })).toBe(false);
    expect(endsBeforeStart({ end: at('2026-12-25T10:00') })).toBe(false);
  });

  it('sends UTC instants and leaves empty fields out', () => {
    expect(toSchedule({})).toEqual({});
    expect(toSchedule({ start: at('2026-12-24T10:00') })).toEqual({ startsAt: new Date('2026-12-24T10:00').toISOString() });
  });
});
