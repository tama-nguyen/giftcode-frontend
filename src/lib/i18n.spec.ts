import { describe, expect, it } from 'vitest';
import { pickLocale, t, LOCALES } from './i18n';

describe('locale selection', () => {
  it('prefers Vietnamese when listed first', () => expect(pickLocale('vi-VN,vi;q=0.9,en;q=0.8')).toBe('vi'));
  it('falls back to English for unsupported languages', () => expect(pickLocale('fr-FR,de;q=0.8')).toBe('en'));
  it('uses the first supported language', () => expect(pickLocale('fr,en;q=0.5')).toBe('en'));
  it('handles a missing header', () => expect(pickLocale(null)).toBe('en'));
});

describe('messages', () => {
  it('has identical keys in every locale', () => {
    const keys = Object.keys(t('en')).sort();
    for (const l of LOCALES) expect(Object.keys(t(l)).sort()).toEqual(keys);
  });
});
