import { describe, expect, it } from 'vitest';
import { fill, t, LOCALES } from './i18n';

describe('messages', () => {
  it('has identical keys in every locale', () => {
    const keys = Object.keys(t('en')).sort();
    for (const l of LOCALES) expect(Object.keys(t(l)).sort()).toEqual(keys);
  });
});

describe('fill with a count', () => {
  it('picks the word that fits the number', () => {
    expect(fill('{n} live {n|code|codes}', { n: 1 })).toBe('1 live code');
    expect(fill('{n} live {n|code|codes}', { n: 0 })).toBe('0 live codes');
    expect(fill('{n} {n|code|codes}', { n: '1,234' })).toBe('1,234 codes');
    expect(fill('{codes} {codes|code|codes} from {games} {games|game|games}', { codes: 1, games: 2 })).toBe('1 code from 2 games');
  });

  it('leaves a placeholder alone when its count is missing', () => {
    expect(fill('{n|code|codes}', {})).toBe('{n|code|codes}');
  });

  it('no English count string is left without its plural', () => {
    for (const [key, text] of Object.entries(t('en'))) {
      if (/\{n\} (\w+ )?(codes|games|days|votes)\b/.test(text)) throw new Error(`${key}: ${text}`);
    }
  });
});
