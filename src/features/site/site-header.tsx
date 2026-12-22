import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import Link from 'next/link';
import { env } from '@/lib/env';
import { LOCALES, type Locale, type Messages } from '@/lib/i18n';
import { Plus, Search } from '@/ui/icons/lucide';
import { LogoMark } from '@/ui/logo-mark';
import { LangSwitch } from './lang-switch';
import { DesktopNav, MobileNav } from './site-nav';
import { ThemeToggle } from './theme-toggle';

/** Sticky site header, 56px tall (the game page toolbar sticks right below it). */
export function SiteHeader({ locale, m, animeHref }: { locale: Locale; m: Messages; animeHref: string | null }) {
  const items = [
    { href: `/${locale}/games`, label: m.games },
    ...(animeHref ? [{ href: animeHref, label: m.animeTitle }] : []),
    { href: `/${locale}/latest`, label: m.latest },
    { href: `/${locale}/trending`, label: m.trending },
  ];
  return (
    <header className="sticky top-0 z-sticky border-b border-border bg-surface/90 backdrop-blur-md">
      <nav aria-label={m.mainNav} className="shell flex h-14 items-center gap-1 sm:gap-2">
        <Link href={`/${locale}`} className="mr-auto flex min-w-0 items-center gap-2.5 text-base font-bold tracking-tight lg:mr-4"><LogoMark className="size-8" /><span className="truncate">{env.siteName}</span></Link>
        <DesktopNav items={items} />
        <div className="flex items-center gap-0.5 sm:gap-1 lg:ml-auto">
          <IconButton label={m.searchTitle} href={`/${locale}/search`} variant="ghost" icon={<Search className="size-5" aria-hidden />} />
          <LangSwitch to={LOCALES.find((l) => l !== locale)!} label={m.lang} className="grid size-9 place-items-center rounded-control text-small font-semibold text-fg-muted transition-colors duration-fast hover:bg-surface-hover hover:text-fg pointer-coarse:size-11" />
          <ThemeToggle label={m.theme} />
          <span className="ml-1.5 max-lg:hidden"><Button label={m.submit} href={`/${locale}/submit`} variant="primary" size="sm" icon={<Plus className="size-4" aria-hidden />} /></span>
          <MobileNav items={[...items, { href: `/${locale}/submit`, label: m.submit }]} labels={{ menu: m.menu, close: m.close }} />
        </div>
      </nav>
    </header>
  );
}
