import { describe, expect, it } from 'vitest';
import { EMPTY_FILTERS, filtersSearch, readFilters, readPage } from './url-state';

describe('codes URL state', () => {
  it('is empty for the defaults', () => expect(filtersSearch(EMPTY_FILTERS)).toBe(''));
  it('round-trips filters and page', () => {
    const f = { q: 'GEN', gameId: '3', status: 'pending' as const, sort: 'expiring' as const, review: true };
    const search = new URLSearchParams(filtersSearch(f, 2));
    expect(readFilters(search)).toEqual(f);
    expect(readPage(search)).toBe(2);
  });
  it('ignores values it does not know', () => {
    const search = new URLSearchParams('status=PENDING&sort=x&game=abc&page=-4');
    expect(readFilters(search)).toEqual(EMPTY_FILTERS);
    expect(readPage(search)).toBe(1);
  });
});
