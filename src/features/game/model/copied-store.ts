'use client';

import { useSyncExternalStore } from 'react';

/**
 * Codes this browser has copied, per game, so a returning player sees "Đã copy" on them. Stored
 * in localStorage only; nothing leaves the device.
 */
const EVENT = 'giftcode:copied';
const key = (slug: string) => `copied:${slug}`;

function read(slug: string): string {
  try { return localStorage.getItem(key(slug)) ?? ''; } catch { return ''; }
}

export function markCopied(slug: string, id: string) {
  try {
    const ids = new Set(read(slug).split(',').filter(Boolean));
    ids.add(id);
    // the newest 200 are plenty and keep the entry small
    localStorage.setItem(key(slug), [...ids].slice(-200).join(','));
    window.dispatchEvent(new Event(EVENT));
  } catch { /* private mode or storage full: the mark is a nicety */ }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb); };
}

/** Whether this code was copied before. False on the server and during hydration. */
export function useWasCopied(slug: string, id: string): boolean {
  const raw = useSyncExternalStore(subscribe, () => read(slug), () => '');
  return raw.split(',').includes(id);
}
