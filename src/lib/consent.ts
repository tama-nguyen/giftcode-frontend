'use client';

import { useSyncExternalStore } from 'react';
import { CONSENT_KEY, CONSENT_VERSION } from './boot-script';
import { updateConsent, type ConsentChoice } from './consent-mode';

export type { ConsentChoice };
const CHANGED = 'consent:changed';
const REOPEN = 'consent:reopen';

const read = (): ConsentChoice | null => {
  const v = document.documentElement.dataset.consent;
  return v === 'granted' || v === 'denied' ? v : null;
};

function subscribe(cb: () => void) {
  window.addEventListener(CHANGED, cb);
  return () => window.removeEventListener(CHANGED, cb);
}

/** The stored choice; `undefined` while rendering on the server, `null` when the visitor has not chosen. */
export const useConsent = (): ConsentChoice | null | undefined => useSyncExternalStore<ConsentChoice | null | undefined>(subscribe, read, () => undefined);

export function setConsent(choice: ConsentChoice) {
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: CONSENT_VERSION, choice, at: Date.now() })); } catch { /* private mode: the choice lasts for this page only */ }
  document.documentElement.dataset.consent = choice;
  window.dispatchEvent(new Event(CHANGED));
  updateConsent(choice);
}

export const reopenConsent = () => window.dispatchEvent(new Event(REOPEN));
export function onReopenConsent(cb: () => void) {
  window.addEventListener(REOPEN, cb);
  return () => window.removeEventListener(REOPEN, cb);
}
