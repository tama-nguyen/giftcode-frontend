import type { Messages } from '@/lib/i18n';
import type { SocialLink } from '@/shared/api/public/site';

/** Network names are brands and stay as they are; only "other" is translated. */
const NAMES: Record<string, string> = { facebook: 'Facebook', x: 'X', youtube: 'YouTube', tiktok: 'TikTok', discord: 'Discord', telegram: 'Telegram', instagram: 'Instagram' };

export const socialLinks = (socials: SocialLink[], m: Messages) => socials.map((s) => ({ href: s.url, label: NAMES[s.kind] ?? m.socialOther }));
