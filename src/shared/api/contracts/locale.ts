/** Locales the public site serves; the API contract uses the same codes. */
export const LOCALES = ['vi', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

