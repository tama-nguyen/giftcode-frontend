import { Badge } from '@astryxdesign/core/Badge';
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { GameCover } from '@/features/site/game-cover';
import { GameIcon } from '@/features/site/game-icon';
import { timeAgo } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { platformName } from '@/lib/taxonomy';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { ExternalLink } from '@/ui/icons/lucide';

/**
 * The game page header, the TapTap way (docs/FRONTEND.md 2b.1): the game's art first, then icon,
 * the one h1, who makes it, the live count, and the one main action. It sits at the top of the main
 * column so the rail starts beside it. The art is a wide strip, so the first code still shows on a
 * 375×667 phone.
 */
export function GameHero({ g, locale, m, now }: { g: PublicGameDetail; locale: Locale; m: Messages; now: number }) {
  const live = g.codes.live.length;
  const newest = g.stats.newestPublishedAt;
  const maker = [g.developer, (g.categories ?? []).map((c) => c.name).join(', ') || null].filter(Boolean).join(' · ');
  const facts = [newest ? fill(m.lastNewCode, { time: timeAgo(newest, m, now) }) : null, g.platforms.map(platformName).join(', ') || null].filter(Boolean).join(' · ');
  return (
    <VStack as="header" gap={5}>
      <span className="max-sm:hidden">
        <Breadcrumbs variant="supporting" label={m.breadcrumb}>
          <BreadcrumbItem href={`/${locale}`}>{m.home}</BreadcrumbItem>
          <BreadcrumbItem href={`/${locale}/games`}>{m.games}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{g.name}</BreadcrumbItem>
        </Breadcrumbs>
      </span>
      {/* phones skip the art so the first code shows without scrolling (docs/FRONTEND.md 4) */}
      <span className="block max-sm:hidden"><GameCover game={g} ratio={2.4} sizes="(max-width: 1024px) 100vw, 860px" isEager /></span>
      <HStack gap={4} align="center" justify="between" wrap="wrap">
        <HStack gap={3} align="center" className="min-w-0 flex-1 basis-72">
          <GameIcon game={g} px={80} />
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Heading level={1}>{locale === 'vi' ? `Code ${g.name}` : `${g.name} ${m.codes}`}</Heading>
            {maker && <Text type="supporting">{maker}</Text>}
          </VStack>
        </HStack>
        {g.officialRedeemUrl && (
          <span className="w-full sm:w-auto">
            <Button label={m.officialRedeem} href={g.officialRedeemUrl} target="_blank" rel="noopener nofollow" variant="primary" width="100%" endContent={<ExternalLink className="size-4" aria-hidden />} />
          </span>
        )}
      </HStack>
      <HStack gap={2} align="center" wrap="wrap">
        <Badge variant={live > 0 ? 'success' : 'neutral'} label={fill(m.liveCodesStat, { n: live })} />
        {facts && <Text type="supporting">{facts}</Text>}
      </HStack>
    </VStack>
  );
}
