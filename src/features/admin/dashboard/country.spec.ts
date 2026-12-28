import { describe, expect, it } from 'vitest';
import { countryFlag, countryName } from './country';

describe('country', () => {
  it('turns a code into its flag, and anything else into a globe', () => {
    expect(countryFlag('VN')).toBe('🇻🇳');
    expect(countryFlag('US')).toBe('🇺🇸');
    expect(countryFlag('XX')).toBe('🌐');
    expect(countryFlag('vn')).toBe('🌐');
  });
  it('names the country in the admin language', () => {
    expect(countryName('VN', 'vi')).toBe('Việt Nam');
    expect(countryName('JP', 'en')).toBe('Japan');
  });
});
