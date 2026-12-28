'use client';

import type { FeedbackKind } from '@/shared/api/contracts/public';

/** The three public write endpoints the browser may call (same origin, rewritten to the API by next.config). */
export const sendFeedback = (body: { giftcodeId: string; kind: FeedbackKind; locale: string; clientId: string }) =>
  fetch('/v1/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);

export const sendSubmission = (body: { gameSlug: string; code: string; rewardText?: string; sourceUrl?: string; website: FormDataEntryValue | null; clientId: string }) =>
  fetch('/v1/submissions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);

/** Fire and forget: survives the page closing, never throws. */
export function sendEvent(event: unknown) {
  try { navigator.sendBeacon?.('/v1/events', new Blob([JSON.stringify(event)], { type: 'application/json' })); } catch { /* analytics must never break the page */ }
}

/** A page of the public site was shown: counted with its country on the server (admin dashboard, Visits). */
export function sendPageView(view: { path: string; locale: string }) {
  try { navigator.sendBeacon?.('/v1/events/page-view', new Blob([JSON.stringify(view)], { type: 'application/json' })); } catch { /* never breaks the page */ }
}
