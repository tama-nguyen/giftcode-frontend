import { describe, expect, it } from 'vitest';
import { boardSearch, EMPTY_BOARD, readBoard } from './url-state';

describe('channel board url state', () => {
  it('round-trips the filters and drops defaults', () => {
    const f = { ...EMPTY_BOARD, q: 'genshin', platform: 'x' as const, ecosystem: 'vn', hasOpenAlert: true, sort: 'name' as const, page: 3 };
    expect(readBoard(new URLSearchParams(boardSearch(f)))).toEqual(f);
    expect(boardSearch(EMPTY_BOARD)).toBe('');
  });
  it('ignores values it does not know', () => {
    expect(readBoard(new URLSearchParams('platform=myspace&sort=x&eco=VN!&page=-2'))).toEqual(EMPTY_BOARD);
  });
});
