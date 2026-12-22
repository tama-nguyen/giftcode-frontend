'use client';

import { useSyncExternalStore } from 'react';

/** What Astryx's `<Theme mode>` takes: the two themes, or `system` before the page has chosen. */
export type ThemeMode = 'light' | 'dark' | 'system';

/** Notifies when something toggles the `dark` class on <html> (the theme toggle or the boot script). */
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}
const current = (): ThemeMode => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

/**
 * The colour theme as Astryx wants it. lib/boot-script.ts decides and stores the theme (a class on
 * <html>, set before first paint); this only reads it, so Astryx and the Tailwind tokens switch together.
 */
export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, current, () => 'system');
}
