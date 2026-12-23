import Link from 'next/link';
import type { SiteContent } from '@/shared/api/public/site';
import type { Hub } from '@/lib/hubs';
import type { Locale, Messages } from '@/lib/i18n';
import { BrandMark } from './brand-mark';
import { CookieSettingsButton } from './cookie-settings-button';
import { socialLinks } from './social-links';

const link = 'inline-flex min-h-8 items-center text-left text-body text-fg-muted hover:text-fg hover:underline pointer-coarse:min-h-11';

export function SiteFooter({ locale, m, hubs, site, needsConsent }: { locale: Locale; m: Messages; hubs: Hub[]; site: SiteContent; needsConsent: boolean }) {
  const socials = socialLinks(site.socials, m);
  const columns = [
    { title: m.explore, links: [['/games', m.allGames], ['/latest', m.latest], ['/trending', m.trending], ['/search', m.searchTitle], ['/submit', m.submit]] },
    ...(hubs.length ? [{ title: m.genres, links: hubs.slice(0, 5).map((h) => [`/games/${h.slug}`, h.name]) }] : []),
    { title: m.information, links: [['/about', m.about], ['/contact', m.contact], ['/privacy', m.privacy], ['/terms', m.terms], ['/disclaimer', m.disclaimer]] },
  ];
  return (
    <footer className="border-t border-border bg-surface">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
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
