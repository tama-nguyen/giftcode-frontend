import Link from 'next/link';
import type { SiteContent } from '@/shared/api/public/site';
import type { Locale, Messages } from '@/lib/i18n';
import { cn } from '@/ui/lib/cn';
import { BrandMark } from './brand-mark';
import { CookieSettingsButton } from './cookie-settings-button';
import type { FooterColumn } from './navigation';
import { socialLinks } from './social-links';

const link = 'inline-flex min-h-8 items-center text-left text-body text-fg-muted hover:text-fg hover:underline pointer-coarse:min-h-11';

/** Written out, as Tailwind only sees whole class names. */
const GRID = ['', 'lg:grid-cols-[1.6fr_1fr]', 'lg:grid-cols-[1.6fr_1fr_1fr]', 'lg:grid-cols-[1.6fr_1fr_1fr_1fr]', 'lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]'];

export function SiteFooter({ locale, m, columns, site, needsConsent }: { locale: Locale; m: Messages; columns: FooterColumn[]; site: SiteContent; needsConsent: boolean }) {
  const socials = socialLinks(site.socials, m);
  const privacy = `/${locale}/privacy`;
  return (
    <footer className="border-t border-border bg-surface">
      {/* two link columns side by side from the phone up: one column stretched the footer far down (owner 2026-12-28) */}
      <div className={cn('shell grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:gap-10 sm:py-12', GRID[columns.length])}>
        <div className="col-span-2 lg:col-span-1">
          <p className="flex items-center gap-2.5 font-bold tracking-tight"><BrandMark logoUrl={site.logoUrl} />{site.siteName}</p>
          {site.tagline && <p className="mt-3 max-w-xs text-body">{site.tagline}</p>}
          <p className="mt-3 max-w-xs whitespace-pre-line text-body leading-relaxed text-fg-muted">{site.footerNote ?? m.footer}</p>
          {(site.operatorName || site.contactEmail) && (
            <p className="mt-3 flex flex-wrap items-center gap-x-3 text-body text-fg-muted">
              {site.operatorName && <span>{site.operatorName}</span>}
              {site.contactEmail && <a href={`mailto:${site.contactEmail}`} className={link}>{site.contactEmail}</a>}
            </p>
          )}
          {socials.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-x-4">
              {socials.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className={link}>{s.label}</a></li>)}
            </ul>
          )}
        </div>
        {columns.map((c) => (
          <nav key={c.key} aria-label={c.title}>
            <p className="mb-2 text-body font-semibold">{c.title}</p>
            <ul>
              {c.links.map((l) => <li key={`${l.href} ${l.label}`}><Link href={l.href} prefetch={false} className={link} {...(l.external && { target: '_blank', rel: 'noopener' })}>{l.label}</Link></li>)}
              {needsConsent && c.links.some((l) => l.href === privacy) && <li><CookieSettingsButton label={m.cookieSettings} className={link} /></li>}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
