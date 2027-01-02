import { Heading } from '@astryxdesign/core/Heading';
import { VStack } from '@astryxdesign/core/VStack';
import { HubLinks } from '@/features/site/hub-links';
import { hubsFrom, inHub } from '@/lib/hubs';
import type { Locale, Messages } from '@/lib/i18n';
import { getAllGames } from '@/shared/api/public/catalog';
import type { PublicGameDetail } from '@/shared/api/contracts/public';

/** The landing pages this game is listed on (its ecosystem and categories), linked back from its page. */
export async function GameHubs({ g, locale, m }: { g: PublicGameDetail; locale: Locale; m: Messages }) {
  const hubs = hubsFrom(await getAllGames(locale), locale).filter((h) => inHub(g, h));
  if (!hubs.length) return null;
  return (
    <VStack as="section" aria-labelledby="hubs" gap={3}>
      <Heading level={2} id="hubs">{m.browseTitle}</Heading>
      <HubLinks hubs={hubs} locale={locale} m={m} />
    </VStack>
  );
}
