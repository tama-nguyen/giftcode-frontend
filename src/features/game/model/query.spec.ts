import { describe, expect, it } from 'vitest';
import { codeQueryString, isVariant, parseCodeQuery } from './query';

describe('code list URL state', () => {
  it('falls back to the default view for missing or bad values', () => {
    expect(parseCodeQuery({})).toEqual({ status: 'live', q: '', sort: 'newest', cat: null, page: 1 });
    expect(parseCodeQuery({ status: 'nope', sort: 'x', cat: 'gold', page: '-3' })).toEqual({ status: 'live', q: '', sort: 'newest', cat: null, page: 1 });
  });
  it('round-trips a filtered view and leaves defaults out of the URL', () => {
    const q = parseCodeQuery({ status: 'expired', q: ' gem ', sort: 'expiring', cat: 'premium_currency', page: '3' });
    expect(q).toEqual({ status: 'expired', q: 'gem', sort: 'expiring', cat: 'premium_currency', page: 3 });
    expect(codeQueryString(q)).toBe('?status=expired&q=gem&sort=expiring&cat=premium_currency&page=3');
    expect(codeQueryString(parseCodeQuery({}))).toBe('');
  });
  it('marks anything but the plain page as a variant', () => {
    expect(isVariant(parseCodeQuery({}))).toBe(false);
    expect(isVariant(parseCodeQuery({ page: '2' }))).toBe(true);
    expect(isVariant(parseCodeQuery({ q: 'abc' }))).toBe(true);
  });
});
