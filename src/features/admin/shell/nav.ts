import { Boxes, ClipboardCheck, ClipboardPaste, Cpu, Gamepad2, LayoutDashboard, LayoutTemplate, Link2, Megaphone, Radio, RefreshCw, Ticket } from '@/ui/icons/lucide';
import type { AdminMessages } from '../i18n';

type NavKey = keyof AdminMessages['nav'];
type GroupKey = keyof AdminMessages['nav']['groups'];
export type NavLeaf = { href: string; key: Exclude<NavKey, 'label' | 'groups'>; icon: typeof Ticket; ownerOnly?: boolean; count?: 'review' };
export type NavGroup = { key: GroupKey; items: NavLeaf[] };

export const NAV: NavGroup[] = [
  { key: 'general', items: [{ href: '/admin', key: 'dashboard', icon: LayoutDashboard }] },
  { key: 'content', items: [
    { href: '/admin/codes', key: 'codes', icon: Ticket },
    { href: '/admin/review', key: 'review', icon: ClipboardCheck, count: 'review' },
    { href: '/admin/channels', key: 'channels', icon: Radio },
    { href: '/admin/import', key: 'import', icon: ClipboardPaste },
    { href: '/admin/games', key: 'games', icon: Gamepad2 },
    { href: '/admin/links', key: 'links', icon: Link2 },
    { href: '/admin/taxonomy', key: 'taxonomy', icon: Boxes },
  ] },
  { key: 'operations', items: [
    { href: '/admin/sources', key: 'sources', icon: RefreshCw },
    { href: '/admin/workers', key: 'workers', icon: Cpu },
  ] },
  { key: 'revenue', items: [
    { href: '/admin/ads', key: 'ads', icon: Megaphone, ownerOnly: true },
    { href: '/admin/site', key: 'site', icon: LayoutTemplate, ownerOnly: true },
  ] },
];

/** The nav item a path belongs to: the longest href that prefixes it. */
export function currentHref(path: string): string | undefined {
  const all = NAV.flatMap((g) => g.items.map((i) => i.href));
  return all.filter((h) => path === h || (h !== '/admin' && path.startsWith(`${h}/`))).sort((a, b) => b.length - a.length)[0];
}

/** Breadcrumb trail for a path: the nav item, then a sub-page when the path goes deeper. */
export function trail(path: string, m: AdminMessages): { label: string; href?: string }[] {
  const href = currentHref(path);
  const leaf = NAV.flatMap((g) => g.items).find((i) => i.href === href);
  const out: { label: string; href?: string }[] = [{ label: m.shell.home, href: '/admin' }];
  if (!leaf || leaf.href === '/admin') return [{ label: m.nav.dashboard }];
  out.push({ label: m.nav[leaf.key], href: path === leaf.href ? undefined : leaf.href });
  if (path === '/admin/games/new') out.push({ label: m.nav.newGame });
  else if (path.startsWith('/admin/games/')) out.push({ label: `#${path.split('/')[3]}` });
  return out;
}
