import { describe, expect, it } from 'vitest';
import { expiryProgress, isFresh, monthYear, timeAgo, workedShare, dayKey, dayLabel, expiryText } from './format';
import { t } from './i18n';

const now = Date.parse('2026-12-22T12:00:00Z');

describe('code metadata helpers', () => {
  it('says how long ago in the visitor language', () => {
    expect(timeAgo('2026-12-22T10:00:00Z', t('vi'), now)).toBe('2 giờ trước');
    expect(timeAgo('2026-12-22T11:59:30Z', t('en'), now)).toBe('just now');
    expect(timeAgo('2026-12-19T12:00:00Z', t('vi'), now)).toBe('3 ngày trước');
  });
  it('marks codes from the last 24 hours as new', () => {
    expect(isFresh('2026-12-22T00:00:00Z', now)).toBe(true);
    expect(isFresh('2026-12-21T11:00:00Z', now)).toBe(false);
    expect(isFresh(null, now)).toBe(false);
  });
  it('measures the life left and its urgency', () => {
    expect(expiryProgress('2026-12-12T12:00:00Z', '2027-01-01T12:00:00Z', now)).toEqual({ left: 0.5, level: 'ok' });
    expect(expiryProgress('2026-12-20T12:00:00Z', '2026-12-23T00:00:00Z', now)?.level).toBe('urgent');
    expect(expiryProgress('2026-12-20T12:00:00Z', '2026-12-24T12:00:00Z', now)?.level).toBe('soon');
    expect(expiryProgress(null, '2026-12-24T12:00:00Z', now)).toBeNull();
  });
  it('formats month and year for titles', () => {
    expect(monthYear('2026-12-05T00:00:00Z', 'vi')).toBe('tháng 12/2026');
    expect(monthYear('2026-12-05T00:00:00Z', 'en')).toBe('December 2026');
  });
  it('shows a worked share only with enough votes', () => {
    expect(workedShare({ worked: 2, failed: 0 })).toBeNull();
    expect(workedShare({ worked: 6, failed: 2 })).toEqual({ pct: 75, n: 8 });
  });
});

describe('day groups (Vietnam time)', () => {
  const now = Date.parse('2026-12-22T10:00:00Z'); // 17:00 in Vietnam
  const m = { groupToday: 'Hôm nay', groupYesterday: 'Hôm qua' };
  it('keys an instant by its Vietnam calendar day', () => {
    expect(dayKey('2026-12-21T17:30:00Z')).toBe('2026-12-22'); // 00:30 next day in Vietnam
    expect(dayKey('2026-12-21T16:30:00Z')).toBe('2026-12-21');
  });
  it('names today, yesterday, then a dated label per language', () => {
    expect(dayLabel('2026-12-22', 'vi', m, now)).toBe('Hôm nay');
    expect(dayLabel('2026-12-21', 'vi', m, now)).toBe('Hôm qua');
    expect(dayLabel('2026-12-20', 'vi', m, now)).toBe('20/12/2026');
    expect(dayLabel('2026-12-20', 'en', m, now)).toBe('Dec 20, 2026');
  });
});

describe('expiryText', () => {
  const now = Date.parse('2026-12-22T00:00:00Z');
  const m = { noExpiryKnown: 'none', expiresIn: 'in {when}', expiresLeftHours: '{n}h', expiresLeftDays: '{n}d', expiredOn: 'ended {date}' };
  it('covers unknown, hours, days and past', () => {
    expect(expiryText(null, 'en', m, now)).toEqual({ text: 'none', tone: 'none' });
    expect(expiryText('2026-12-22T05:00:00Z', 'en', m, now)).toEqual({ text: 'in 5h', tone: 'urgent' });
    expect(expiryText('2026-12-24T00:00:00Z', 'en', m, now)).toEqual({ text: 'in 2d', tone: 'soon' });
    expect(expiryText('2026-12-31T00:00:00Z', 'en', m, now).tone).toBe('ok');
    expect(expiryText('2026-12-21T00:00:00Z', 'en', m, now).tone).toBe('over');
  });
});
