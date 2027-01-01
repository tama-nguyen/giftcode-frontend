import type { Messages } from '@/lib/i18n';

const LABELS: Record<string, keyof Messages> = {
  official_site: 'channelWebsite', discord: 'channelDiscord', roblox_group: 'channelRobloxGroup', facebook: 'channelFacebook',
  youtube: 'channelYoutube', x: 'channelX', tiktok: 'channelTiktok', roblox_description: 'channelRobloxDescription',
};

export const channelLabel = (platform: string, m: Messages): string => m[LABELS[platform] ?? 'channelOther'];

/** Nothing for a worldwide channel. */
export function regionLabel(region: string, m: Messages): string | null {
  if (region === 'global') return null;
  return region === 'vn' ? m.regionVn : region.toUpperCase();
}

/** The address as the link's text, so two channels of one kind can be told apart. */
export const shortUrl = (url: string): string => url.replace(/^https:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
