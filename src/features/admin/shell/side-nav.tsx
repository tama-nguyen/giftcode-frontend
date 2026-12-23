'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { usePathname } from 'next/navigation';
import { LogOut } from '@/ui/icons/lucide';
import { LogoMark } from '@/ui/logo-mark';
import { getDashboard } from '@/shared/api/admin/dashboard';
import { logout } from '@/shared/api/admin/auth';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { useReviewCountRefresh } from '../shared/review-signal';
import { useMe } from './admin-shell';
import { currentHref, NAV } from './nav';

/**
 * Grouped admin navigation in an Astryx SideNav. On desktop it is a full-height rail that
 * collapses to icons; on phones the same nav fills AppShell's drawer.
 */
export function AdminSideNav({ siteName, isCollapsed, onCollapsedChange, drawer }: { siteName: string; isCollapsed: boolean; onCollapsedChange?: (c: boolean) => void; drawer?: boolean }) {
  const path = usePathname();
  const { m } = useAdminI18n();
  const me = useMe();
  const { data, reload } = useAdminQuery(['dashboard'], getDashboard);
  useReviewCountRefresh(reload);
  const review = data ? data.review.pending + data.review.flagged : 0;
  const active = currentHref(path);
  async function signOut() {
    await logout().catch(() => undefined);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose: the session changed, so no cached admin state may survive
    window.location.href = '/admin/login';
  }
  return (
    <div data-testid={drawer ? 'admin-drawer-nav' : 'admin-sidebar'} className="h-full">
      <SideNav
        className="h-full"
        collapsible={drawer ? false : { isCollapsed, onCollapsedChange, hasButton: true, buttonLabel: isCollapsed ? m.shell.expand : m.shell.collapse }}
        header={<SideNavHeading icon={<LogoMark className="size-8" />} heading={siteName} subheading={m.brand} headingHref="/admin" />}
        footer={
          <SideNavSection title={m.shell.account} isHeaderHidden>
            <SideNavItem label={m.shell.logout} icon={LogOut} onClick={signOut} />
          </SideNavSection>
        }
      >
        <nav aria-label={m.nav.label} className="contents">
          {NAV.map((g) => {
            const items = g.items.filter((i) => !i.ownerOnly || me.owner);
            if (!items.length) return null;
            return (
              <SideNavSection key={g.key} title={m.nav.groups[g.key]}>
                {items.map((i) => (
                  <SideNavItem
                    key={i.href}
                    label={m.nav[i.key]}
                    icon={i.icon}
                    href={i.href}
                    isSelected={active === i.href}
                    endContent={i.count === 'review' && review > 0 ? <Badge variant="warning" label={String(review)} /> : undefined}
                  />
                ))}
              </SideNavSection>
            );
          })}
        </nav>
      </SideNav>
    </div>
  );
}
