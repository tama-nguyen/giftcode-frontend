import type { SourceType } from '@/shared/api/admin/sources';
import type { Reliability } from '@/shared/api/contracts/admin';

/** Every source type the API accepts, with a short Vietnamese name and an example config. */
export const SOURCE_TYPES: Record<SourceType, { label: string; example: string }> = {
  public_api: { label: 'API công khai', example: '{\n  "url": "https://api.example.com/codes?game=genshin",\n  "itemsPath": "active",\n  "codeField": "code",\n  "rewardField": "rewards"\n}' },
  mediawiki: { label: 'Wiki (MediaWiki)', example: '{\n  "apiUrl": "https://example.wiki.gg/api.php",\n  "page": "Codes",\n  "codeHeader": "Code",\n  "rewardHeader": "Reward"\n}' },
  rss: { label: 'RSS', example: '{\n  "url": "https://store.steampowered.com/feeds/news/app/<appid>/"\n}' },
  official_web: { label: 'Trang web chính thức', example: '{\n  "url": "https://example.com/news",\n  "allowedHosts": ["example.com"]\n}' },
  youtube_api: { label: 'YouTube API', example: '{\n  "channelId": "UCxxxxxxxxxxxxxxxxxxxxxx",\n  "maxResults": 10\n}' },
  community: { label: 'Trang cộng đồng', example: '{\n  "url": "https://example.com/codes-page"\n}' },
  discord_bot: { label: 'Discord bot', example: '{}' },
  manual: { label: 'Nhập tay', example: '{}' },
};
export const typeLabel = (t: SourceType) => SOURCE_TYPES[t].label;

/** Only the owner may mark a source official or trusted (codes from those can publish without review). */
export const reliabilityChoices = (owner: boolean): Reliability[] => (owner ? ['unverified', 'community', 'trusted', 'official'] : ['unverified', 'community']);

/** Every automated source is fetched at most hourly; the API refuses a shorter interval. */
export const MIN_INTERVAL = 60;

export function parseConfig(text: string): Record<string, unknown> | null {
  try { const v: unknown = JSON.parse(text || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null; } catch { return null; }
}
