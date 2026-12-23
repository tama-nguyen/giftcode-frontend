import type { Messages } from '@/lib/i18n';
import type { HubGroupKey } from '@/lib/hubs';
import type { NavColumn, NavEntry, SiteNavigation } from '@/shared/api/public/site';
import { siteHref } from '@/shared/rich-text/site-href';

/** One menu link, ready to show. `key` says which built-in page it is; null for the owner's own link. */
export interface MenuLink { key: string | null; href: string; label: string; external: boolean }
export type SidebarEntry = ({ kind: 'link' } & MenuLink) | { kind: 'group'; key: HubGroupKey; label: string | null };
export interface FooterColumn { key: string; title: string; links: MenuLink[] }

const PAGES: Record<string, { path: string; label: keyof Messages }> = {
  home: { path: '/', label: 'home' }, games: { path: '/games', label: 'games' }, latest: { path: '/latest', label: 'latest' }, trending: { path: '/trending', label: 'trending' },
  search: { path: '/search', label: 'searchTitle' }, submit: { path: '/submit', label: 'submit' }, about: { path: '/about', label: 'about' }, contact: { path: '/contact', label: 'contact' },
  privacy: { path: '/privacy', label: 'privacy' }, terms: { path: '/terms', label: 'terms' }, disclaimer: { path: '/disclaimer', label: 'disclaimer' },
};
const GROUPS: readonly string[] = ['genre', 'theme', 'ecosystem'] satisfies HubGroupKey[];
/** Reading pages: they have no place in the side menu, so the rail repeats them as small print. */
const INFORMATION: ReadonlySet<string> = new Set(['about', 'contact', 'privacy', 'terms', 'disclaimer']);

/** A key this version of the site does not know is left out. */
function menuLink(entry: NavEntry, locale: string, m: Messages, names: Partial<Record<string, string>> = {}): MenuLink | null {
  if (entry.url) return entry.label ? { key: null, label: entry.label, ...siteHref(entry.url, locale) } : null;
  const page = entry.key ? PAGES[entry.key] : undefined;
  if (!page) return null;
  return { key: entry.key, label: entry.label ?? names[entry.key!] ?? String(m[page.label]), ...siteHref(page.path, locale) };
}
const links = (entries: NavEntry[], locale: string, m: Messages, names?: Partial<Record<string, string>>) => entries.flatMap((e) => menuLink(e, locale, m, names) ?? []);

export function sidebarEntries(nav: SiteNavigation, locale: string, m: Messages): SidebarEntry[] {
  return nav.sidebar.flatMap((e): SidebarEntry[] => {
    if (e.key && GROUPS.includes(e.key)) return [{ kind: 'group', key: e.key as HubGroupKey, label: e.label }];
    const link = menuLink(e, locale, m);
    return link ? [{ kind: 'link', ...link }] : [];
  });
}

/** The phone menu: the links of the side menu. Home is the logo, and the game types are on the games page. */
export function mobileLinks(entries: SidebarEntry[], anime: MenuLink | null): MenuLink[] {
  const shown = entries.flatMap((e) => (e.kind === 'link' && e.key !== 'home' ? [e] : []));
  if (!anime || !entries.some((e) => e.kind === 'group' && e.key === 'theme')) return shown;
  const after = shown.findIndex((e) => e.key === 'games') + 1;
  return [...shown.slice(0, after), anime, ...shown.slice(after)];
}

function columnTitle(c: NavColumn, m: Messages): string {
  if (c.title) return c.title;
  return c.key === 'explore' ? m.explore : c.key === 'genres' ? m.genres : m.information;
}

export function footerColumns(nav: SiteNavigation, genres: { href: string; name: string }[], locale: string, m: Messages): FooterColumn[] {
  return nav.footer
    .map((c, i) => ({
      key: c.key ?? `own-${i}`,
      title: columnTitle(c, m),
      links: c.key === 'genres' ? genres.map((g) => ({ key: null, href: g.href, label: g.name, external: false })) : links(c.links, locale, m, { games: m.allGames }),
    }))
    .filter((c) => c.links.length > 0);
}

/** What the rail shows at its foot on desktop, where the footer is hidden: the reading pages and the owner's own links. */
export const smallPrint = (nav: SiteNavigation, locale: string, m: Messages): MenuLink[] =>
  links(nav.footer.filter((c) => c.key !== 'genres').flatMap((c) => c.links), locale, m).filter((l) => l.key === null || INFORMATION.has(l.key));

export type SidebarRun = { kind: 'link'; items: Extract<SidebarEntry, { kind: 'link' }>[] } | { kind: 'group'; items: Extract<SidebarEntry, { kind: 'group' }>[] };
/** Neighbours of one kind share a section of the rail, whatever order the owner chose. */
export function sidebarRuns(entries: SidebarEntry[]): SidebarRun[] {
  const runs: SidebarRun[] = [];
  for (const e of entries) {
    const last = runs.at(-1);
    if (e.kind === 'link') {
      if (last?.kind === 'link') last.items.push(e);
      else runs.push({ kind: 'link', items: [e] });
    } else if (last?.kind === 'group') last.items.push(e);
    else runs.push({ kind: 'group', items: [e] });
  }
  return runs;
}
