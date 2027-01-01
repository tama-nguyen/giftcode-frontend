import { describe, expect, it } from 'vitest';
import { t } from '@/lib/i18n';
import { channelLabel, regionLabel, shortUrl } from './channels';

describe('official channels', () => {
  const m = t('en');

  it('names each platform, and calls an unknown one another official page', () => {
    expect(channelLabel('roblox_group', m)).toBe('Roblox group');
    expect(channelLabel('something_new', m)).toBe(m.channelOther);
  });

  it('names a region only when the channel is not worldwide', () => {
    expect(regionLabel('global', m)).toBeNull();
    expect(regionLabel('vn', m)).toBe('Vietnam');
  });

  it('shortens the address', () => {
    expect(shortUrl('https://www.facebook.com/game/?ref=1')).toBe('facebook.com/game');
  });
});
