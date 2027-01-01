import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/VStack';
import { fill, type Messages } from '@/lib/i18n';
import { codeQueryString, parseCodeQuery } from './model/query';
import type { RewardGroup } from './model/reward-groups';

/** "What you can get", one heading per reward with its live-code count and a link to those codes. */
export function RewardGroups({ groups, base, m }: { groups: RewardGroup[]; base: string; m: Messages }) {
  return (
    <Grid columns={{ minWidth: 200 }} columnGap={4} rowGap={4}>
      {groups.map((g) => (
        <VStack key={g.anchor} gap={1} id={g.anchor} className="min-w-0 scroll-mt-20">
          <Heading level={3}>{fill(m.rewardGroup, { reward: g.name, n: g.count })}</Heading>
          <Link href={`${base}${codeQueryString({ ...parseCodeQuery({}), q: g.name.slice(0, 80) })}#codes`}>{m.rewardGroupShow}</Link>
        </VStack>
      ))}
    </Grid>
  );
}
