import type { Messages } from '@/lib/i18n';
import type { AdPlacement, AdsData } from '@/shared/api/public/catalog';

/** A sponsor or affiliate link the owner typed in, ready to show with the label the law and Google ask for. */
export interface PartnerView { label: string; title: string; text: string | null; href: string }

export const configText = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);

export function partnerView({ config, provider }: AdPlacement, m: Messages): PartnerView | null {
  const href = configText(config['url'], 500);
  const title = configText(config['title'], 100);
  if (!title || !href?.startsWith('https://')) return null;
  return { label: provider === 'affiliate' ? m.affiliate : m.sponsored, title, text: configText(config['text'], 200) ?? null, href };
}

export const AFTER_COPY_SLOT = 'after-copy';

/** The card for after the third copy. Never AdSense: opening an ad because someone pressed Copy breaks its policy. */
export function afterCopyPartner(ads: AdsData, m: Messages): PartnerView | null {
  const p = ads.enabled ? ads.placements.find((x) => x.slotKey === AFTER_COPY_SLOT && x.provider !== 'adsense') : undefined;
  return p ? partnerView(p, m) : null;
}
