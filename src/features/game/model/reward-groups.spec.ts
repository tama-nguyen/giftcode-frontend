import { describe, expect, it } from 'vitest';
import { anchorOf, rewardGroups } from './reward-groups';

const code = (...names: string[]) => ({ rewards: names.map((itemName) => ({ itemName, quantity: null })) });

describe('rewardGroups', () => {
  it('counts codes per item, once per code, most codes first', () => {
    expect(rewardGroups([code('Beli', 'X2 EXP'), code('X2 EXP', 'X2 EXP'), code()])).toEqual([
      { name: 'X2 EXP', count: 2, anchor: 'reward-x2-exp' },
      { name: 'Beli', count: 1, anchor: 'reward-beli' },
    ]);
  });

  it('keeps at most eight groups and unique anchors', () => {
    expect(rewardGroups([code(...'abcdefghij'.split(''))])).toHaveLength(8);
    expect(rewardGroups([code('Đá', 'Da')]).map((g) => g.anchor)).toEqual(['reward-da', 'reward-da-2']);
  });

  it('builds an anchor without accents or punctuation', () => expect(anchorOf('Đặt lại chỉ số (Reset)!')).toBe('dat-lai-chi-so-reset'));
});
