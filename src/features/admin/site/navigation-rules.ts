import type { ColumnKey, NavColumn, NavKey, NavLink, Navigation } from '@/shared/api/admin/navigation';

/** The same limits as site/domain/navigation.py in the backend, so a mistake shows before saving. */
export const MAX_SIDEBAR = 12;
export const MAX_COLUMNS = 4;
export const MAX_LINKS = 8;
export const NAME_LIMIT = 40;
const FOOTER_KEYS: NavKey[] = ['home', 'games', 'latest', 'trending', 'search', 'submit', 'about', 'contact', 'privacy', 'terms', 'disclaimer'];
const REQUIRED_FOOTER: ReadonlySet<string> = new Set<NavKey>(['privacy', 'terms', 'contact']);

export const sidebarRequired = (l: NavLink) => l.key === 'home';
export const footerRequired = (l: NavLink) => !!l.key && REQUIRED_FOOTER.has(l.key);
/** A column holding a required link can be neither hidden nor deleted. */
export const columnRequired = (c: NavColumn) => c.links.some(footerRequired);

/** https, or a page of this site that visitors may open. */
export const validLinkUrl = (value: string) => {
  const url = value.trim();
  return url.length <= 300 && /^(https:\/\/[^\s\\]+|\/([^/\s\\][^\s\\]*)?)$/.test(url) && !/^\/(admin|admin-api|api|v1)(\/|\?|$)/.test(url);
};

/** Built-in pages no column links to. */
export const unusedPages = (footer: NavColumn[]): NavKey[] => {
  const used = new Set(footer.flatMap((c) => c.links.map((l) => l.key)));
  return FOOTER_KEYS.filter((k) => !used.has(k));
};
export const unusedColumns = (footer: NavColumn[]): ColumnKey[] => (['explore', 'genres', 'information'] as const).filter((k) => !footer.some((c) => c.key === k));

export const pageLink = (key: NavKey): NavLink => ({ id: key, key, url: '', enabled: true, labels: { vi: '', en: '' } });

/** The list with the item `id` at place `to`. */
export function placed<T extends { id: string }>(list: T[], id: string, to: number): T[] {
  const item = list.find((x) => x.id === id);
  if (!item) return list;
  const rest = list.filter((x) => x.id !== id);
  return [...rest.slice(0, to), item, ...rest.slice(to)];
}

const named = (names: { vi: string; en: string }) => !!names.vi.trim() && !!names.en.trim();
export const validNavigation = (n: Navigation) =>
  n.footer.every((c) => c.key !== null || named(c.titles)) && [...n.sidebar, ...n.footer.flatMap((c) => c.links)].every((l) => l.key !== null || (named(l.labels) && validLinkUrl(l.url)));
