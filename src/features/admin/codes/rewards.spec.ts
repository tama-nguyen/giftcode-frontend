import { describe, expect, it } from 'vitest';
import { endOfDay, parseRewards } from './rewards';

describe('parseRewards', () => {
  it('splits items and quantities', () => expect(parseRewards('Gems x77, Mora x1000')).toEqual([{ itemName: 'Gems', quantity: 77 }, { itemName: 'Mora', quantity: 1000 }]));
  it('keeps a thousands separator inside one number', () => expect(parseRewards('Mora x10,000; Gems x5')).toEqual([{ itemName: 'Mora', quantity: 10000 }, { itemName: 'Gems', quantity: 5 }]));
  it('keeps free text as an item without quantity', () => expect(parseRewards('Stat reset')).toEqual([{ itemName: 'Stat reset', quantity: null }]));
});

describe('endOfDay', () => {
  it('is the last second of that UTC day', () => expect(endOfDay('2027-06-30')).toBe('2027-06-30T23:59:59.000Z'));
  it('is null when empty', () => expect(endOfDay('')).toBeNull());
});
