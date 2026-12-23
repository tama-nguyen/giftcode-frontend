import type { VnLicense } from '@/shared/api/contracts/admin';
/** Values the catalog and the API know. Free text is still accepted by the API for ecosystem, so an unknown value is kept as-is. */
export const ECOSYSTEMS: { value: string; label: string }[] = [
  { value: 'mobile', label: 'Game di động' }, { value: 'roblox', label: 'Roblox' }, { value: 'hoyoverse', label: 'HoYoverse' },
  { value: 'kuro', label: 'Kuro Games' }, { value: 'pc', label: 'PC' }, { value: 'vn', label: 'Game Việt' }, { value: 'other', label: 'Khác' },
];
export const ecosystemLabel = (v: string) => ECOSYSTEMS.find((e) => e.value === v)?.label ?? v;

export const STORE_FIELDS = [
  { key: 'appStoreId', label: 'App Store ID', placeholder: '1517783697' },
  { key: 'googlePlayId', label: 'Google Play ID', placeholder: 'com.miHoYo.GenshinImpact' },
  { key: 'robloxPlaceId', label: 'Roblox place ID', placeholder: '2753915549' },
  { key: 'steamAppId', label: 'Steam app ID', placeholder: '1245620' },
] as const;
export type StoreKey = (typeof STORE_FIELDS)[number]['key'];

export const LOCALES = [{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'English' }] as const;
export type FormLocale = (typeof LOCALES)[number]['value'];

export const VN_LICENSES: { value: VnLicense; label: string }[] = [
  { value: 'unknown', label: 'Chưa rõ' }, { value: 'licensed', label: 'Đã cấp phép' }, { value: 'unlicensed', label: 'Không cấp phép' },
];
