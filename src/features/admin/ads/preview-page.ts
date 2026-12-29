import type { GameItem } from '@/shared/api/contracts/admin';
import type { PageType } from '@/shared/api/admin/ads';
import type { Placement } from '@/shared/api/contracts/admin';
import type { Locale } from '@/lib/i18n';
import type { Slot } from './ad-slots';
import { isIn } from './move-rules';
import { scheduleState } from './schedule';

/** The game page with the most codes: it shows every slot a game page has. */
export const sampleGame = (games: GameItem[], locale: Locale) =>
  games.filter((g) => g.status === 'published' && g.adsEnabled && g.activeCodes > 0 && g.locales.includes(locale)).sort((a, b) => b.activeCodes - a.activeCodes)[0] ?? null;

/** The public address a preview shows; null when no game can stand in for the game page. */
export function previewPath(page: PageType, locale: Locale, games: GameItem[]): string | null {
  if (page === 'home') return `/${locale}`;
  if (page === 'game_list') return `/${locale}/games`;
  if (page !== 'game_detail') return `/${locale}/${page}`;
  const game = sampleGame(games, locale);
  return game && `/${locale}/games/${game.slug}/codes`;
}

export const isLive = (p: Placement) => p.enabled && scheduleState(p) === 'running';
/** The banner readers of this language get in a slot; when none is on, the one that waits there. */
export function shownIn(items: Placement[], slot: Slot, locale: Locale): Placement | null {
  const here = items.filter((p) => isIn(p, slot) && (p.locale === null || p.locale === locale));
  const rank = (p: Placement) => (isLive(p) ? 2 : 0) + (p.locale === locale ? 1 : 0);
  return here.sort((a, b) => rank(b) - rank(a))[0] ?? null;
}

/** The page is one tall picture here, so nothing in it may stretch to the height of the window. */
// the page scrolls inside the frame, driven by the admin's scrollbar beside it: its own bar stays hidden
const FLAT = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}';

/** A public page as a still picture: no script (so no visit is counted and no ad is requested), every ad slot open and empty. */
export function stillPage(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script').forEach((s) => s.remove());
  doc.querySelectorAll('[data-ad-spot]').forEach((el) => { el.removeAttribute('hidden'); el.replaceChildren(); });
  // the public site starts dark
  doc.documentElement.classList.add('dark');
  const style = doc.createElement('style');
  style.textContent = FLAT;
  doc.head.append(style);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}
