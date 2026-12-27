import { describe, expect, it } from 'vitest';
import { browserLocale, chooseLocale } from './locale-choice';

describe('browser language', () => {
  it('prefers Vietnamese when listed first', () => expect(browserLocale('vi-VN,vi;q=0.9,en;q=0.8')).toBe('vi'));
  it('uses the first supported language', () => expect(browserLocale('fr,en;q=0.5')).toBe('en'));
  it('finds none for unsupported languages', () => expect(browserLocale('fr-FR,de;q=0.8')).toBeNull());
  it('handles a missing header', () => expect(browserLocale(null)).toBeNull());
});

describe('locale choice', () => {
  it('gives Vietnamese to a visitor in Vietnam with an English browser', () =>
    expect(chooseLocale({ country: 'VN', acceptLanguage: 'en-US,en;q=0.9' })).toBe('vi'));
  it('gives English to a visitor abroad with an English browser', () =>
    expect(chooseLocale({ country: 'US', acceptLanguage: 'en-US,en;q=0.9' })).toBe('en'));
  it('gives Vietnamese to a visitor abroad whose browser asks for it', () =>
    expect(chooseLocale({ country: 'JP', acceptLanguage: 'vi,en;q=0.5' })).toBe('vi'));
  it('falls back to English for other languages abroad', () =>
    expect(chooseLocale({ country: 'FR', acceptLanguage: 'fr-FR,fr;q=0.9' })).toBe('en'));
  it('keeps the visitor’s own choice over the country', () => expect(chooseLocale({ saved: 'en', country: 'VN' })).toBe('en'));
  it('ignores a saved value that is not a language', () => expect(chooseLocale({ saved: 'xx', country: 'VN' })).toBe('vi'));
  it('accepts a lower-case country', () => expect(chooseLocale({ country: 'vn' })).toBe('vi'));
  it('treats unknown or Tor as no country', () => {
    expect(chooseLocale({ country: 'XX', acceptLanguage: 'en' })).toBe('en');
    expect(chooseLocale({ country: 'T1', acceptLanguage: 'vi' })).toBe('vi');
  });
  it('uses English with nothing to go on', () => expect(chooseLocale({})).toBe('en'));
});
