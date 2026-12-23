'use client';

import { track } from '@/lib/client';
import { trackRedeemConversion } from './conversion';

export type RedeemContext = { gameSlug?: string; giftcodeId?: string; locale?: string };

/** One click on a link to the official redeem page: our own event, then the Google Ads conversion (only after consent). */
export function redeemClick({ gameSlug, giftcodeId, locale }: RedeemContext) {
  track({ type: 'redeem_click', gameSlug, giftcodeId, locale });
  trackRedeemConversion();
}
