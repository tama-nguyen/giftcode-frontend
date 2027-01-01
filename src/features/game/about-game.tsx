import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { Block } from './block';
import { otherNames } from './model/alt-names';
import { rewardGroups } from './model/reward-groups';
import { RewardGroups } from './reward-groups';

/** The game's own text, its other names, and its live codes grouped by reward. */
export function AboutGame({ g, locale, m }: { g: PublicGameDetail; locale: Locale; m: Messages }) {
  // with one or two codes the groups only repeat the chips of the codes above (plan 19, 4.2)
  const groups = g.codes.live.length >= 3 ? rewardGroups(g.codes.live) : [];
  const names = otherNames(g.name, g.altNames);
  if (!g.description && !names.length && !groups.length) return null;
  return (
    <Block id="about" title={`${m.aboutGame} ${g.name}`}>
      <VStack gap={4}>
        {g.description && <Text as="p" display="block" color="secondary" className="max-w-prose whitespace-pre-line">{g.description}</Text>}
        {names.length > 0 && <Text as="p" display="block" type="supporting">{fill(m.altNames, { names: names.join(', ') })}</Text>}
        {groups.length > 0 && <RewardGroups groups={groups} base={`/${locale}/games/${g.slug}/codes`} m={m} />}
      </VStack>
    </Block>
  );
}
