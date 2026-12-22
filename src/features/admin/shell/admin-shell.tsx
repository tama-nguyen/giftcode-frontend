'use client';

import { AppShell } from '@astryxdesign/core/AppShell';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { Button } from '@astryxdesign/core/Button';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Me } from '@/shared/api/contracts/admin';
import { admin, ApiError, setCsrf } from '@/shared/api/admin/client';
import { errorText } from '../errors';
import { useAdminI18n } from '../i18n';
import { ConfirmProvider } from '../shared/confirm';
import { AdminSideNav } from './side-nav';
import { AdminTopBar } from './top-bar';

const MeCtx = createContext<Me | null>(null);
/** The signed-in admin. Only used below the shell, which renders nothing until it is known. */
export function useMe() {
  const me = useContext(MeCtx);
  if (!me) throw new Error('useMe outside the admin shell');
  return { ...me, owner: me.role === 'owner' };
}

const COLLAPSED = 'admin:sidebar';

/**
 * The admin frame: Astryx AppShell with a full-height SideNav (collapsible on desktop, a drawer on
 * phones), a sticky top bar (breadcrumbs, search, theme, language, account) and full-width content
 * with one gutter. Pages render inside AppShell's own <main>.
 */
const readCollapsed = () => { try { return localStorage.getItem(COLLAPSED) === '1'; } catch { return false; } };
const subscribeCollapsed = (cb: () => void) => { window.addEventListener(COLLAPSED, cb); return () => window.removeEventListener(COLLAPSED, cb); };

export function AdminShell({ siteName, children }: { siteName: string; children: ReactNode }) {
  const router = useRouter();
  const { m } = useAdminI18n();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState('');
  const collapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    admin<Me>('/auth/me').then((r) => { setCsrf(r.csrfToken); setMe(r); }).catch((e) => { if (e instanceof ApiError && e.status === 401) router.replace('/admin/login'); else setError(errorText(e)); });
  }, [router]);

  const onCollapsedChange = (c: boolean) => { try { localStorage.setItem(COLLAPSED, c ? '1' : '0'); } catch { /* ignore */ } window.dispatchEvent(new Event(COLLAPSED)); };

  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center bg-canvas p-6 text-center">
        <div><p role="alert" className="text-body font-semibold">{error}</p><div className="mt-4"><Button label={m.shell.reload} onClick={() => window.location.reload()} /></div></div>
      </div>
    );
  }
  if (!me) {
    return (
      <div className="flex min-h-dvh bg-canvas" aria-busy="true">
        <span className="sr-only">{m.shell.loading}</span>
        <div className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block" />
        <div className="flex-1 p-6"><Skeleton width={220} height={28} /><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} index={i} height={112} />)}</div></div>
      </div>
    );
  }

  return (
    <MeCtx.Provider value={me}>
      <ConfirmProvider>
        <AppShell
          height="fill"
          variant="surface"
          contentPadding={0}
          sideNav={<AdminSideNav siteName={siteName} isCollapsed={collapsed} onCollapsedChange={onCollapsedChange} />}
          mobileNav={{ hasToggle: false, isOpen: drawer, onOpenChange: setDrawer, breakpoint: 'lg', content: <MobileNav data-testid="admin-drawer" label={m.nav.label} isOpen={drawer} onOpenChange={setDrawer}><AdminSideNav siteName={siteName} isCollapsed={false} drawer /></MobileNav> }}
        >
          <AdminTopBar onOpenMenu={() => setDrawer(true)} />
          <div className="px-4 pb-16 pt-6 md:px-6 xl:px-8">{children}</div>
        </AppShell>
      </ConfirmProvider>
    </MeCtx.Provider>
  );
}
