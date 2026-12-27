import { describe, expect, it } from 'vitest';
import { t, LOCALES } from './i18n';

describe('messages', () => {
  it('has identical keys in every locale', () => {
    const keys = Object.keys(t('en')).sort();
    for (const l of LOCALES) expect(Object.keys(t(l)).sort()).toEqual(keys);
  });
});
