import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import Link from 'next/link';
import { LOCALES, type Locale, type Messages } from '@/lib/i18n';
import { Plus, Search } from '@/ui/icons/lucide';
import { BrandMark } from './brand-mark';
import { LangSwitch } from './lang-switch';
import { SearchForm } from './search-form';
import { MobileNav } from './site-nav';
import { ThemeToggle } from './theme-toggle';

/**
 * Sticky site header, 64px tall, laid out like TapTap's (docs/FRONTEND.md 2b.1): the logo over the
 * left rail, a wide search field in the middle, the one main action on the right. The page links
 * live in the left rail on desktop and in the menu on phones.
 */
export function SiteHeader({ locale, m, animeHref, siteName, logoUrl }: { locale: Locale; m: Messages; animeHref: string | null; siteName: string; logoUrl: string | null }) {
  const items = [
    { href: `/${locale}/games`, label: m.games },
    ...(animeHref ? [{ href: animeHref, label: m.animeTitle }] : []),
    { href: `/${locale}/latest`, label: m.latest },
    { href: `/${locale}/trending`, label: m.trending },
  ];
  return (
    <header className="sticky top-0 z-sticky bg-surface/95 backdrop-blur-md">
      <nav aria-label={m.mainNav} className="flex h-16 items-center gap-2 px-4 lg:gap-6 lg:px-6">
        <Link href={`/${locale}`} className="mr-auto flex min-w-0 items-center gap-2.5 text-base font-bold tracking-tight lg:mr-0 lg:w-56 lg:shrink-0"><BrandMark logoUrl={logoUrl} /><span className="truncate">{siteName}</span></Link>
        <span className="hidden min-w-0 max-w-xl flex-1 lg:block"><SearchForm locale={locale} m={m} isCompact /></span>
        <div className="flex items-center gap-0.5 sm:gap-1 lg:ml-auto">
          <span className="lg:hidden"><IconButton label={m.searchTitle} href={`/${locale}/search`} variant="ghost" icon={<Search className="size-5" aria-hidden />} /></span>
          <span className="lg:hidden"><LangSwitch to={LOCALES.find((l) => l !== locale)!} label={m.lang} className="grid size-9 place-items-center rounded-control text-small font-semibold text-fg-muted transition-colors duration-fast hover:bg-surface-hover hover:text-fg pointer-coarse:size-11" /></span>
          <span className="lg:hidden"><ThemeToggle label={m.theme} /></span>
          <span className="max-lg:hidden"><Button label={m.submit} href={`/${locale}/submit`} variant="primary" icon={<Plus className="size-4" aria-hidden />} /></span>
          <MobileNav items={[...items, { href: `/${locale}/submit`, label: m.submit }]} labels={{ menu: m.menu, close: m.close }} />
        </div>
      </nav>
    </header>
  );
}
