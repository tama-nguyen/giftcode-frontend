'use client';

import { useSyncExternalStore } from 'react';
import { CONSENT_KEY, CONSENT_VERSION } from './boot-script';

export type ConsentChoice = 'granted' | 'denied';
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
  const before = read();
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: CONSENT_VERSION, choice, at: Date.now() })); } catch { /* private mode: the choice lasts for this page only */ }
  document.documentElement.dataset.consent = choice;
  window.dispatchEvent(new Event(CHANGED));
  // Scripts that already ran cannot be unloaded, so withdrawing permission reloads the page without them.
  if (before === 'granted' && choice === 'denied') window.location.reload();
}

export const reopenConsent = () => window.dispatchEvent(new Event(REOPEN));
export function onReopenConsent(cb: () => void) {
  window.addEventListener(REOPEN, cb);
  return () => window.removeEventListener(REOPEN, cb);
}
