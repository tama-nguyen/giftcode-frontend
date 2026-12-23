import { describe, expect, it } from 'vitest';
import { t } from '@/lib/i18n';
import type { AdsData } from '@/shared/api/public/catalog';
import { afterCopyPartner } from './partner-view';

const ads = (provider: string, config: Record<string, unknown>, enabled = true): AdsData => ({ enabled, placements: [{ slotKey: 'after-copy', provider, config }] }) as AdsData;
const CARD = { title: 'Shop', url: 'https://example.com' };

describe('card after a copy', () => {
  it('is labelled by kind', () => {
    expect(afterCopyPartner(ads('sponsored', CARD), t('en'))).toEqual({ label: t('en').sponsored, title: 'Shop', text: null, href: 'https://example.com' });
    expect(afterCopyPartner(ads('affiliate', CARD), t('vi'))?.label).toBe(t('vi').affiliate);
  });
  it.each([
    ['AdSense', ads('adsense', CARD)], ['ads switched off', ads('sponsored', CARD, false)],
    ['a link that is not https', ads('sponsored', { ...CARD, url: 'http://example.com' })], ['no title', ads('sponsored', { url: CARD.url })],
  ])('is nothing for %s', (_name, data) => expect(afterCopyPartner(data, t('en'))).toBeNull());
});
