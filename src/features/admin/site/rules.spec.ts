import { describe, expect, it } from 'vitest';
import { isoToLocal, localToIso, moved, slideState, validImageUrl, validTrackingId } from './rules';

describe('site rules', () => {
  it('accepts an empty tracking id and the right formats only', () => {
    expect(validTrackingId('ga4MeasurementId', '')).toBe(true);
    expect(validTrackingId('ga4MeasurementId', 'G-TEST1234')).toBe(true);
    expect(validTrackingId('googleAdsId', 'AW-12')).toBe(false);
    expect(validTrackingId('gtmContainerId', 'G-TEST1234')).toBe(false);
  });

  it('accepts https and uploaded images only', () => {
    expect(validImageUrl('/media/2026-12/a.png')).toBe(true);
    expect(validImageUrl('http://example.com/a.png')).toBe(false);
  });

  it('says why a slide is not on the site', () => {
    const now = Date.parse('2026-12-23T00:00:00Z');
    expect(slideState({ enabled: true, startsAt: '2026-12-24T00:00:00Z', endsAt: null }, now)).toBe('scheduled');
    expect(slideState({ enabled: true, startsAt: null, endsAt: '2026-12-22T00:00:00Z' }, now)).toBe('ended');
    expect(slideState({ enabled: false, startsAt: null, endsAt: null }, now)).toBe('hidden');
  });

  it('keeps the instant through the date input and stops at the ends of a list', () => {
    expect(localToIso(isoToLocal('2026-12-23T10:30:00.000Z'))).toBe('2026-12-23T10:30:00.000Z');
    expect(moved([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(moved([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
  });
});
