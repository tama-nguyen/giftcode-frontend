import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import Link from 'next/link';
import type { Locale, Messages } from '@/lib/i18n';
import type { PublicGameCard } from '@/shared/api/contracts/public';

/**
 * Every published game by name, on the first page of /games: the grid above shows 24 at a time, and this keeps
 * each game page two clicks from the home page. No prefetch: hundreds of links in view would each fetch a page.
 */
export function AllGamesIndex({ games, locale, m }: { games: PublicGameCard[]; locale: Locale; m: Pick<Messages, 'allGamesIndex'> }) {
  const sorted = [...games].sort((a, b) => a.name.localeCompare(b.name, locale));
  return (
    <VStack as="section" aria-labelledby="all-games" gap={4} className="pt-10">
      <Heading level={2} id="all-games">{m.allGamesIndex}</Heading>
      <Grid columns={{ minWidth: 150, max: 5 }} columnGap={4} rowGap={0}>
        {sorted.map((g) => (
          <Link key={g.slug} href={`/${locale}/games/${g.slug}/codes`} prefetch={false} className="flex min-h-8 min-w-0 items-center hover:underline pointer-coarse:min-h-11">
            <Text maxLines={1}>{g.name}</Text>
          </Link>
        ))}
      </Grid>
    </VStack>
  );
}
