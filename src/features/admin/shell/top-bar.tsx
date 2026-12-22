'use client';

import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { IconButton } from '@astryxdesign/core/IconButton';
import { TextInput } from '@astryxdesign/core/TextInput';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toggleTheme } from '@/shared/theme/toggle-theme';
import { ExternalLink, Languages, LogOut, Menu, Moon, Search, Sun, UserRound } from '@/ui/icons/lucide';
import { admin } from '@/shared/api/admin/client';
import { useAdminI18n } from '../i18n';
import { useMe } from './admin-shell';
import { trail } from './nav';

/**
 * Sticky top bar of the content column: menu button (phones), breadcrumbs, code search (goes to the
 * codes list), theme and language toggles, and the account menu.
 */
export function AdminTopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const { m, locale, setLocale } = useAdminI18n();
  const me = useMe();
  const [q, setQ] = useState('');
  const crumbs = trail(path, m);
  const search = () => { const v = q.trim(); router.push(v ? `/admin/codes?q=${encodeURIComponent(v)}` : '/admin/codes'); };
  async function logout() {
    await admin('/auth/logout', { method: 'POST' }).catch(() => undefined);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose: the session changed, so no cached admin state may survive
    window.location.href = '/admin/login';
  }
  return (
    <div className="sticky top-0 z-sticky flex h-14 items-center gap-2 border-b border-border bg-surface/90 px-3 backdrop-blur md:px-6 xl:px-8">
      <div className="lg:hidden"><IconButton label={m.shell.openMenu} icon={<Menu className="size-5" aria-hidden />} variant="ghost" onClick={onOpenMenu} /></div>
      <div className="min-w-0 flex-1 overflow-hidden">
        <Breadcrumbs label="Breadcrumb">
          {crumbs.map((c, i) => <BreadcrumbItem key={`${c.label}-${i}`} href={c.href} isCurrent={i === crumbs.length - 1}>{c.label}</BreadcrumbItem>)}
        </Breadcrumbs>
      </div>
      <form role="search" className="hidden w-72 md:block xl:w-80" onSubmit={(e) => { e.preventDefault(); search(); }}>
        <TextInput label={m.shell.search} isLabelHidden value={q} onChange={setQ} placeholder={m.shell.searchPlaceholder} startIcon={Search} size="sm" onEnter={search} />
      </form>
      <IconButton
        label={m.shell.theme}
        variant="ghost"
        icon={<><Moon className="size-5 dark:hidden" aria-hidden /><Sun className="hidden size-5 dark:block" aria-hidden /></>}
        onClick={() => toggleTheme()}
      />
      <IconButton label={m.shell.language} tooltip={m.shell.language} variant="ghost" icon={<Languages className="size-5" aria-hidden />} onClick={() => setLocale(locale === 'vi' ? 'en' : 'vi')} />
      <DropdownMenu
        alignment="end"
        hasChevron={false}
        button={{ label: `${m.shell.account}: ${me.email}`, variant: 'ghost', isIconOnly: true, icon: <UserRound className="size-5" aria-hidden /> }}
        header={<div className="px-3 py-2"><p className="truncate text-body font-medium text-fg">{me.email}</p><p className="text-meta text-fg-muted">{me.owner ? m.shell.owner : m.shell.editor}</p></div>}
        items={[
          { label: m.shell.viewSite, icon: <ExternalLink className="size-4" aria-hidden />, onClick: () => window.open('/', '_blank', 'noopener') },
          { type: 'divider' },
          { label: m.shell.logout, icon: <LogOut className="size-4" aria-hidden />, onClick: logout, variant: 'destructive' },
        ]}
      />
    </div>
  );
}
