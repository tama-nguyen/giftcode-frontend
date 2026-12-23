'use client';

import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { SideNav, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { reopenConsent } from '@/lib/consent';
import type { HubGroupKey } from '@/lib/hubs';
import { toggleTheme } from '@/shared/theme/toggle-theme';
import { Boxes, Flame, Gamepad2, Globe2, House, Moon, Shapes, Sparkles, Ticket } from '@/ui/icons/lucide';

export type SideNavLabels = {
  home: string; games: string; latest: string; trending: string; browse: string; viewAll: string;
  language: string; appearance: string; about: string; contact: string; privacy: string; terms: string; siteName: string; cookieSettings: string;
};

/** One foldable list of landing pages in the rail; `more` adds a link to the full game list. */
export interface NavGroup { key: HubGroupKey; label: string; items: { href: string; name: string }[]; more: boolean }

const GROUP_ICON: Record<HubGroupKey, ReactNode> = {
  genre: <Shapes className="size-5" aria-hidden />,
  theme: <Sparkles className="size-5" aria-hidden />,
  ecosystem: <Boxes className="size-5" aria-hidden />,
};

/**
 * The public site's left rail, laid out like TapTap's (docs/FRONTEND.md 2b.1): the pages, then the game
 * types in foldable groups (genres open, the rest closed), then language and appearance, and the small print at the bottom.
 * Search and "Submit a code" are in the header.
 * Desktop only; phones keep the header menu.
 */
export function PublicSideNav({ locale, otherLocale, groups, labels, socials, asksConsent }: { locale: string; otherLocale: string; groups: NavGroup[]; labels: SideNavLabels; socials: { href: string; label: string }[]; asksConsent: boolean }) {
  const path = usePathname();
  const at = (href: string) => path === href;
  const under = (href: string) => path === href || path.startsWith(`${href}/`);
  const rest = path.split('/').slice(2).join('/');
  const base = `/${locale}`;
  const small = [
    { href: `${base}/about`, label: labels.about }, { href: `${base}/contact`, label: labels.contact },
    { href: `${base}/privacy`, label: labels.privacy }, { href: `${base}/terms`, label: labels.terms },
  ];
  return (
    <SideNav
      footer={(
        <VStack gap={2}>
          <HStack gap={2} wrap="wrap">{small.map((l) => <Link key={l.href} href={l.href} type="supporting">{l.label}</Link>)}</HStack>
          {/* the footer that holds this on a phone is hidden here, and consent must stay changeable */}
          {asksConsent && <HStack><Button label={labels.cookieSettings} variant="ghost" size="sm" onClick={reopenConsent} /></HStack>}
          {socials.length > 0 && <HStack gap={2} wrap="wrap">{socials.map((s) => <Link key={s.href} href={s.href} type="supporting" isExternalLink>{s.label}</Link>)}</HStack>}
          <Text type="supporting">{`© ${new Date().getFullYear()} ${labels.siteName}`}</Text>
        </VStack>
      )}
    >
      <SideNavSection title={labels.games} isHeaderHidden>
        <SideNavItem label={labels.home} icon={<House className="size-5" aria-hidden />} href={base} isSelected={at(base)} size="lg" />
        <SideNavItem label={labels.games} icon={<Gamepad2 className="size-5" aria-hidden />} href={`${base}/games`} isSelected={at(`${base}/games`)} size="lg" />
        <SideNavItem label={labels.latest} icon={<Ticket className="size-5" aria-hidden />} href={`${base}/latest`} isSelected={at(`${base}/latest`)} size="lg" />
        <SideNavItem label={labels.trending} icon={<Flame className="size-5" aria-hidden />} href={`${base}/trending`} isSelected={at(`${base}/trending`)} size="lg" />
      </SideNavSection>
      <SideNavSection title={labels.browse}>
        {groups.map((g) => (
          <SideNavItem key={g.key} label={g.label} icon={GROUP_ICON[g.key]} size="lg" collapsible={{ defaultIsCollapsed: g.key !== 'genre' && !g.items.some((h) => under(h.href)) }}>
            {[...g.items.map((h) => <SideNavItem key={h.href} label={h.name} href={h.href} isSelected={under(h.href)} />),
              ...(g.more ? [<SideNavItem key="more" label={labels.viewAll} href={`${base}/games`} />] : [])]}
          </SideNavItem>
        ))}
      </SideNavSection>
      <SideNavSection title={labels.appearance} isHeaderHidden>
        <SideNavItem label={`${labels.language} · ${otherLocale.toUpperCase()}`} icon={<Globe2 className="size-5" aria-hidden />} href={`/${otherLocale}${rest ? `/${rest}` : ''}`} size="lg" />
        <SideNavItem label={labels.appearance} icon={<Moon className="size-5" aria-hidden />} onClick={() => toggleTheme()} size="lg" />
      </SideNavSection>
    </SideNav>
  );
}
