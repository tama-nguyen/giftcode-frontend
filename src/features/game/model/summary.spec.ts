import { describe, expect, it } from 'vitest';
import { t } from '@/lib/i18n';
import { changelogText, summaryParts } from './summary';

const day = { date: '2026-12-29', added: ['A', 'B', 'C'], addedCount: 3, expiredCount: 0 };
const game = (over: object = {}) => ({
  name: 'Blox Fruits', codes: { live: [{}, {}], expired: [] }, stats: { topRewards: [{ itemName: 'X2 EXP' }, { itemName: 'Beli' }] },
  activity: { changelog: [{ ...day, added: [], addedCount: 0, expiredCount: 1 }, day], cadenceDays: null, lastAddedAt: null }, ...over,
}) as unknown as Parameters<typeof summaryParts>[0];

describe('summaryParts', () => {
  it('says how many codes work, the latest added day and the main rewards', () => {
    expect(summaryParts(game(), 'en', t('en'))).toEqual(['2 working Blox Fruits codes', '3 new codes on Dec 29, 2026', 'Main rewards: X2 EXP, Beli']);
    expect(summaryParts(game(), 'vi', t('vi'))[0]).toBe('2 code Blox Fruits còn hạn');
  });

  it('leaves out what it has no data for', () => {
    const empty = game({ codes: { live: [], expired: [] }, stats: { topRewards: [] }, activity: { changelog: [], cadenceDays: null, lastAddedAt: null } });
    expect(summaryParts(empty, 'vi', t('vi'))).toEqual([]);
  });
});

describe('changelogText', () => {
  it('names the added codes and counts the expired ones, plural-aware', () => {
    expect(changelogText({ ...day, expiredCount: 1 }, t('en'))).toBe('added 3 codes: A, B, C; 1 code expired');
    expect(changelogText({ ...day, added: [], addedCount: 0, expiredCount: 2 }, t('vi'))).toBe('2 code hết hạn');
  });

  it('says how many codes it does not name', () => expect(changelogText({ ...day, addedCount: 12 }, t('vi'))).toBe('thêm 12 code: A, B, C và 9 code khác'));
});
