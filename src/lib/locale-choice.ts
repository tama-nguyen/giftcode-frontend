import { DEFAULT_LOCALE, isLocale, type Locale } from '@/shared/api/contracts/locale';

/** Holds the language the visitor picked with the switch. A preference, not tracking: it stays in the browser. */
export const LOCALE_COOKIE = 'lang';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Countries whose visitors get Vietnamese first. The country comes from Cloudflare (CF-IPCountry). */
const VIETNAMESE_COUNTRIES = new Set(['VN']);

/** Remembers the language picked with a switch (sidebar or header), in the browser only. */
export function rememberLocale(locale: Locale): void {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

/** The first supported language in an Accept-Language header, if any. */
export function browserLocale(header: string | null): Locale | null {
  for (const part of (header ?? '').split(',')) {
    const tag = part.split(';')[0]!.trim().toLowerCase().split('-')[0]!;
    if (isLocale(tag)) return tag;
  }
  return null;
}

/**
 * Language for a visitor who opened a page without one in the address ("/" or an old link).
 * Their own earlier choice wins, then the country they are in (Vietnam gets Vietnamese, whatever the browser says),
 * then the browser language, then English. Addresses that already name a language are never redirected.
 */
export function chooseLocale(input: { saved?: string | null; country?: string | null; acceptLanguage?: string | null }): Locale {
  if (input.saved && isLocale(input.saved)) return input.saved;
  if (input.country && VIETNAMESE_COUNTRIES.has(input.country.trim().toUpperCase())) return 'vi';
  return browserLocale(input.acceptLanguage ?? null) ?? DEFAULT_LOCALE;
}
