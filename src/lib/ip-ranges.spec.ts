import { describe, expect, it } from 'vitest';
import { inRanges, parseCidr, type Cidr } from './ip-ranges';

const list = (...cidrs: string[]) => cidrs.map(parseCidr).filter((c): c is Cidr => c !== null);

describe('ip ranges', () => {
  it('matches IPv4 inside a range and not next to it', () => {
    const google = list('66.249.64.0/27');
    expect(inRanges('66.249.64.1', google)).toBe(true);
    expect(inRanges('66.249.64.31', google)).toBe(true);
    expect(inRanges('66.249.64.32', google)).toBe(false);
    expect(inRanges('::ffff:66.249.64.5', google)).toBe(true);
  });

  it('matches IPv6 with compressed groups', () => {
    const google = list('2001:4860:4801:10::/64');
    expect(inRanges('2001:4860:4801:10::1', google)).toBe(true);
    expect(inRanges('2001:4860:4801:11::1', google)).toBe(false);
    expect(inRanges('66.249.64.1', google)).toBe(false);
  });

  it('ignores what is not an address or a range', () => {
    expect(parseCidr('66.249.64.0/33')).toBeNull();
    expect(parseCidr('999.1.1.1/8')).toBeNull();
    expect(parseCidr('1::2::3/64')).toBeNull();
    expect(inRanges('not-an-ip', list('0.0.0.0/0'))).toBe(false);
  });
});
