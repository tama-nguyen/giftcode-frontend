'use client';

import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { SideNav, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { usePathname } from 'next/navigation';
import { reopenConsent } from '@/lib/consent';
import { toggleTheme } from '@/shared/theme/toggle-theme';
import { Flame, Gamepad2, Globe2, House, Moon, Plus, Search, Ticket } from '@/ui/icons/lucide';

export type SideNavLabels = {
  home: string; games: string; allGames: string; latest: string; trending: string; search: string; submit: string;
  language: string; appearance: string; about: string; contact: string; privacy: string; terms: string; siteName: string; cookieSettings: string;
};

/**
 * The public site's left rail, laid out like TapTap's (docs/FRONTEND.md 2b.1): the pages, the game
 * types under "Games", then language and appearance, and the small print at the bottom.
 * Desktop only; phones keep the header menu.
 */
export function PublicSideNav({ locale, otherLocale, hubs, labels, socials, asksConsent }: { locale: string; otherLocale: string; hubs: { href: string; name: string }[]; labels: SideNavLabels; socials: { href: string; label: string }[]; asksConsent: boolean }) {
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
        <SideNavItem label={labels.games} icon={<Gamepad2 className="size-5" aria-hidden />} href={`${base}/games`} isSelected={at(`${base}/games`)} size="lg" collapsible={false}>
          {hubs.map((h) => <SideNavItem key={h.href} label={h.name} href={h.href} isSelected={under(h.href)} />)}
        </SideNavItem>
        <SideNavItem label={labels.latest} icon={<Ticket className="size-5" aria-hidden />} href={`${base}/latest`} isSelected={at(`${base}/latest`)} size="lg" />
        <SideNavItem label={labels.trending} icon={<Flame className="size-5" aria-hidden />} href={`${base}/trending`} isSelected={at(`${base}/trending`)} size="lg" />
        <SideNavItem label={labels.search} icon={<Search className="size-5" aria-hidden />} href={`${base}/search`} isSelected={at(`${base}/search`)} size="lg" />
        <SideNavItem label={labels.submit} icon={<Plus className="size-5" aria-hidden />} href={`${base}/submit`} isSelected={at(`${base}/submit`)} size="lg" />
      </SideNavSection>
      <SideNavSection title={labels.appearance} isHeaderHidden>
        <SideNavItem label={`${labels.language} · ${otherLocale.toUpperCase()}`} icon={<Globe2 className="size-5" aria-hidden />} href={`/${otherLocale}${rest ? `/${rest}` : ''}`} size="lg" />
        <SideNavItem label={labels.appearance} icon={<Moon className="size-5" aria-hidden />} onClick={() => toggleTheme()} size="lg" />
      </SideNavSection>
    </SideNav>
  );
}
