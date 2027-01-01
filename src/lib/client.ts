'use client';

import { sendEvent } from '@/shared/api/public/actions';

/** Anonymous per-browser id used only to dedupe feedback votes. Not an identity, never sent with PII. */
export function clientId(): string {
  try {
    let id = localStorage.getItem('cid');
    if (!id) { id = crypto.randomUUID().replace(/-/g, '').slice(0, 32); localStorage.setItem('cid', id); }
    return id;
  } catch { return 'anon'; }
}

export interface TrackEvent { type: 'code_copy' | 'code_copy_all' | 'redeem_click' | 'feedback_submit' | 'share' | 'sponsor_view' | 'sponsor_click' | 'sponsor_close'; giftcodeId?: string; gameSlug?: string; locale?: string }

/** Sent to GA4 by their call sites under their own names and parameters (lib/ga-events). */
const NAMED_IN_GA = new Set<TrackEvent['type']>(['code_copy', 'redeem_click']);

/** Business events go to our own table; GA4 gets a copy, under the consent state Google was told. */
export function track(event: TrackEvent) {
  sendEvent(event);
  if (NAMED_IN_GA.has(event.type)) return;
  try { window.gtag?.('event', event.type, { game: event.gameSlug, language: event.locale }); } catch { /* same */ }
}

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; adsbygoogle?: unknown[] }
}
