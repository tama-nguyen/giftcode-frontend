import type { Locale } from '@/shared/api/contracts/locale';

/** Product names are the same in every language, so they live here and not in the message files. */
const PLATFORMS: Record<string, string> = {
  pc: 'PC', ios: 'iOS', android: 'Android', web: 'Web', mac: 'Mac', playstation: 'PlayStation', ps4: 'PS4', ps5: 'PS5', xbox: 'Xbox', switch: 'Switch', 'nintendo-switch': 'Nintendo Switch', roblox: 'Roblox', steam: 'Steam', vr: 'VR',
};
const ECOSYSTEMS: Record<string, string | Record<Locale, string>> = {
  roblox: 'Roblox', hoyoverse: 'HoYoverse', kuro: 'Kuro Games', pc: 'PC',
  mobile: { vi: 'Game di động', en: 'Mobile games' }, vn: { vi: 'Game Việt', en: 'Vietnam' }, other: { vi: 'Khác', en: 'Other' },
};
const ECOSYSTEM_ORDER = ['mobile', 'roblox', 'hoyoverse', 'kuro', 'pc', 'vn', 'other'];

const titleCase = (slug: string) => slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

export const platformName = (slug: string) => PLATFORMS[slug] ?? titleCase(slug);

export function ecosystemName(slug: string, locale: Locale): string {
  const n = ECOSYSTEMS[slug];
  return !n ? titleCase(slug) : typeof n === 'string' ? n : n[locale];
}

export const byEcosystemOrder = (a: string, b: string) => {
  const rank = (s: string) => { const i = ECOSYSTEM_ORDER.indexOf(s); return i < 0 ? ECOSYSTEM_ORDER.length : i; };
  return rank(a) - rank(b) || a.localeCompare(b);
};
