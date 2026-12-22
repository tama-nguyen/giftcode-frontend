import { ExternalLink } from '@/ui/icons/lucide';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { formatDate } from '@/lib/format';
import type { Locale, Messages } from '@/lib/i18n';
import { platformName } from '@/lib/taxonomy';

function storeLinks(g: PublicGameDetail, locale: Locale) {
  const s = g.store;
  return [
    s?.appStoreId && { label: 'App Store', href: `https://apps.apple.com/${locale === 'vi' ? 'vn' : 'us'}/app/id${encodeURIComponent(s.appStoreId)}` },
    s?.googlePlayId && { label: 'Google Play', href: `https://play.google.com/store/apps/details?id=${encodeURIComponent(s.googlePlayId)}` },
    s?.robloxPlaceId && { label: 'Roblox', href: `https://www.roblox.com/games/${encodeURIComponent(s.robloxPlaceId)}` },
    s?.steamAppId && { label: 'Steam', href: `https://store.steampowered.com/app/${encodeURIComponent(s.steamAppId)}` },
  ].filter((x) => !!x);
}

/** Facts about the game. A field the data does not have is left out. */
export function GameInfo({ g, locale, m }: { g: PublicGameDetail; locale: Locale; m: Messages }) {
  const rows = [
    [m.developer, g.developer], [m.publisher, g.publisher !== g.developer ? g.publisher : null], [m.releaseDate, g.releaseDate && formatDate(g.releaseDate, locale)],
    [m.platforms, g.platforms.map(platformName).join(', ')], [m.genres, (g.categories ?? []).map((c) => c.name).join(', ')], [m.updated, formatDate(g.contentUpdatedAt, locale)],
  ].filter((r): r is [string, string] => Boolean(r[1]));
  const links = [...(g.officialUrl ? [{ label: m.officialSite, href: g.officialUrl }] : []), ...storeLinks(g, locale)];
  return (
    <section aria-labelledby="info" className="rounded-card border border-border bg-surface p-5">
      <h2 id="info" className="text-base font-semibold tracking-tight">{m.gameInfo}</h2>
      <dl className="mt-3 divide-y divide-border text-body">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="shrink-0 text-fg-muted">{k}</dt><dd className="min-w-0 break-words text-right font-semibold">{v}</dd></div>)}
      </dl>
      {links.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-9 items-center gap-1.5 rounded-control border border-border px-3 text-small font-semibold transition-colors duration-fast hover:bg-surface-hover pointer-coarse:h-11">{l.label}<ExternalLink className="size-3.5 text-fg-subtle" aria-hidden /></a></li>)}
        </ul>
      )}
    </section>
  );
}
