import Link from 'next/link';
import { LogoMark } from '@/ui/logo-mark';
import { env, needsConsent } from '@/lib/env';
import type { Hub } from '@/lib/hubs';
import type { Locale, Messages } from '@/lib/i18n';
import { CookieSettingsButton } from './cookie-settings-button';

const link = 'inline-flex min-h-8 items-center text-left text-body text-fg-muted hover:text-fg hover:underline pointer-coarse:min-h-11';

export function SiteFooter({ locale, m, hubs }: { locale: Locale; m: Messages; hubs: Hub[] }) {
  const columns = [
    { title: m.explore, links: [['/games', m.allGames], ['/latest', m.latest], ['/trending', m.trending], ['/search', m.searchTitle], ['/submit', m.submit]] },
    ...(hubs.length ? [{ title: m.genres, links: hubs.slice(0, 5).map((h) => [`/games/${h.slug}`, h.name]) }] : []),
    { title: m.information, links: [['/about', m.about], ['/contact', m.contact], ['/privacy', m.privacy], ['/terms', m.terms]] },
  ];
  return (
    <footer className="border-t border-border bg-surface">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 font-bold tracking-tight"><LogoMark className="size-8" />{env.siteName}</p>
          <p className="mt-3 max-w-xs text-body leading-relaxed text-fg-muted">{m.footer}</p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-2 text-body font-semibold">{c.title}</p>
            <ul>
              {c.links.map(([href, label]) => <li key={href}><Link href={`/${locale}${href}`} prefetch={false} className={link}>{label}</Link></li>)}
              {c.title === m.information && needsConsent && <li><CookieSettingsButton label={m.cookieSettings} className={link} /></li>}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
