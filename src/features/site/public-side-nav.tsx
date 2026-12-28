'use client';

import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { SideNav, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { reopenConsent } from '@/lib/consent';
import { rememberLocale } from '@/lib/locale-choice';
import type { Locale } from '@/shared/api/contracts/locale';
import type { HubGroupKey } from '@/lib/hubs';
import { hasAdminHint } from '@/shared/admin-hint';
import { toggleTheme } from '@/shared/theme/toggle-theme';
import type { MenuLink, SidebarRun } from './navigation';
import { Boxes, Flame, Gamepad2, Globe2, House, LayoutDashboard, Link2, Moon, Shapes, Sparkles, Ticket } from '@/ui/icons/lucide';

export type SideNavLabels = { menu: string; browse: string; viewAll: string; language: string; appearance: string; dashboard: string; siteName: string; cookieSettings: string };

/** One foldable list of landing pages in the rail; `more` adds a link to the full game list. */
export interface NavGroup { key: HubGroupKey; label: string; items: { href: string; name: string }[]; more: boolean }

const PAGE_ICON: Record<string, ReactNode> = {
  home: <House className="size-5" aria-hidden />,
  games: <Gamepad2 className="size-5" aria-hidden />,
  latest: <Ticket className="size-5" aria-hidden />,
  trending: <Flame className="size-5" aria-hidden />,
};
// read after hydration only: the server never knows, so the first paint matches it and the button then appears
const noChange = () => () => {};
const useIsAdmin = () => useSyncExternalStore(noChange, hasAdminHint, () => false);

const OWN_LINK = <Link2 className="size-5" aria-hidden />;
const GROUP_ICON: Record<HubGroupKey, ReactNode> = {
  genre: <Shapes className="size-5" aria-hidden />,
  theme: <Sparkles className="size-5" aria-hidden />,
  ecosystem: <Boxes className="size-5" aria-hidden />,
};

/**
 * The public site's left rail, laid out like TapTap's (docs/FRONTEND.md 2b.1): what the owner put in the menu (by default the pages, then the
 * game types in foldable groups: genres open, the rest closed), then language and appearance, and the small print at the bottom.
 * Search and "Submit a code" are in the header.
 * Desktop only; phones keep the header menu.
 */
export function PublicSideNav({ locale, otherLocale, runs, groups, small, labels, socials, asksConsent }: { locale: string; otherLocale: Locale; runs: SidebarRun[]; groups: NavGroup[]; small: MenuLink[]; labels: SideNavLabels; socials: { href: string; label: string }[]; asksConsent: boolean }) {
  const path = usePathname();
  const at = (href: string) => path === href;
  const under = (href: string) => path === href || path.startsWith(`${href}/`);
  const rest = path.split('/').slice(2).join('/');
  const base = `/${locale}`;
  const firstGroups = runs.find((r) => r.kind === 'group');
  const isAdmin = useIsAdmin();
  return (
    <SideNav
      footer={(
        <VStack gap={2}>
          <HStack gap={2} wrap="wrap">{small.map((l) => <Link key={`${l.href} ${l.label}`} href={l.href} type="supporting" isExternalLink={l.external}>{l.label}</Link>)}</HStack>
          {/* the footer that holds this on a phone is hidden here, and consent must stay changeable */}
          {asksConsent && <HStack><Button label={labels.cookieSettings} variant="ghost" size="sm" onClick={reopenConsent} /></HStack>}
          {socials.length > 0 && <HStack gap={2} wrap="wrap">{socials.map((s) => <Link key={s.href} href={s.href} type="supporting" isExternalLink>{s.label}</Link>)}</HStack>}
          <Text type="supporting">{`© ${new Date().getFullYear()} ${labels.siteName}`}</Text>
        </VStack>
      )}
    >
      {runs.map((run, i) => (run.kind === 'link' ? (
        <SideNavSection key={i} title={labels.menu} isHeaderHidden>
          {run.items.map((l) => <SideNavItem key={`${l.href} ${l.label}`} label={l.label} icon={l.key ? PAGE_ICON[l.key] : OWN_LINK} href={l.href} {...(l.external && { target: '_blank', rel: 'noopener' })} isSelected={at(l.href)} size="lg" />)}
        </SideNavSection>
      ) : (
        <SideNavSection key={i} title={labels.browse} isHeaderHidden={run !== firstGroups}>
          {run.items.flatMap(({ key }) => groups.filter((g) => g.key === key)).map((g) => (
            <SideNavItem key={g.key} label={g.label} icon={GROUP_ICON[g.key]} size="lg" collapsible={{ defaultIsCollapsed: g.key !== 'genre' && !g.items.some((h) => under(h.href)) }}>
              {[...g.items.map((h) => <SideNavItem key={h.href} label={h.name} href={h.href} isSelected={under(h.href)} />),
                ...(g.more ? [<SideNavItem key="more" label={labels.viewAll} href={`${base}/games`} />] : [])]}
            </SideNavItem>
          ))}
        </SideNavSection>
      )))}
      <SideNavSection title={labels.appearance} isHeaderHidden>
        {/* only for a browser signed in to the admin (shared/admin-hint); the admin pages still check the session */}
        {isAdmin && <SideNavItem label={labels.dashboard} icon={<LayoutDashboard className="size-5" aria-hidden />} href="/admin" size="lg" />}
        <SideNavItem label={`${labels.language} · ${otherLocale.toUpperCase()}`} icon={<Globe2 className="size-5" aria-hidden />} href={`/${otherLocale}${rest ? `/${rest}` : ''}`}
          onClick={() => rememberLocale(otherLocale)} size="lg" />
        <SideNavItem label={labels.appearance} icon={<Moon className="size-5" aria-hidden />} onClick={() => toggleTheme()} size="lg" />
      </SideNavSection>
    </SideNav>
  );
}
