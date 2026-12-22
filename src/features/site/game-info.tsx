import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Grid } from '@astryxdesign/core/Grid';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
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

/**
 * Facts about the game in a three-column grid, label over value, like TapTap's "Game Details" box
 * (docs/FRONTEND.md 2b.1); a field the data does not have is left out. The caller puts it in a Card.
 */
export function GameInfo({ g, locale, m }: { g: PublicGameDetail; locale: Locale; m: Messages }) {
  const rows = [
    [m.platforms, g.platforms.map(platformName).join(', ')], [m.releaseDate, g.releaseDate && formatDate(g.releaseDate, locale)], [m.updated, formatDate(g.contentUpdatedAt, locale)],
    [m.developer, g.developer], [m.publisher, g.publisher !== g.developer ? g.publisher : null], [m.genres, (g.categories ?? []).map((c) => c.name).join(', ')],
  ].filter((r): r is [string, string] => Boolean(r[1]));
  const links = [...(g.officialUrl ? [{ label: m.officialSite, href: g.officialUrl }] : []), ...storeLinks(g, locale)];
  return (
    <Grid columns={{ minWidth: 150, max: 3 }} columnGap={6} rowGap={4}>
      {rows.map(([k, v]) => (
        <VStack key={k} gap={0.5}>
          <Text type="supporting">{k}</Text>
          <Text wordBreak="break-word">{v}</Text>
        </VStack>
      ))}
      {links.length > 0 && (
        <VStack gap={0.5}>
          <Text type="supporting">{m.links}</Text>
          <HStack gap={3} wrap="wrap">{links.map((l) => <Link key={l.href} href={l.href} isExternalLink rel="noopener noreferrer nofollow">{l.label}</Link>)}</HStack>
        </VStack>
      )}
    </Grid>
  );
}
