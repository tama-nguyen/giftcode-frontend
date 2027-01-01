'use client';

import { track } from '@/lib/client';
import { gaRedeemClick } from '@/lib/ga-events';
import { trackRedeemConversion } from './conversion';

export type RedeemContext = { gameSlug?: string; giftcodeId?: string; locale?: string };

/** One click on a link to the official redeem page: our own event, then GA4 and the Google Ads conversion. */
export function redeemClick({ gameSlug, giftcodeId, locale }: RedeemContext) {
  track({ type: 'redeem_click', gameSlug, giftcodeId, locale });
  gaRedeemClick(gameSlug);
  trackRedeemConversion();
}
