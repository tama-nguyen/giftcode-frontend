import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Messages } from '@/lib/i18n';
import type { latestStats } from './model/query';

/** Four figures over the list: what came in today, from how many games, what ends today, what works now. */
export function LatestStats({ stats, m }: { stats: ReturnType<typeof latestStats>; m: Messages }) {
  const items = [
    { label: m.latestStatNew, value: stats.new24h, isAccent: true },
    { label: m.latestStatGames, value: stats.games24h, isAccent: false },
    { label: m.latestStatExpiring, value: stats.expiring24h, isAccent: false },
    { label: m.latestStatLive, value: stats.liveTotal, isAccent: false },
  ];
  return (
    <Grid columns={{ minWidth: 150, max: 4 }} columnGap={4} rowGap={4}>
      {items.map((it) => (
        <Card key={it.label} padding={4}>
          <VStack gap={1}>
            <Text size="3xl" weight="bold" color={it.isAccent ? 'accent' : 'primary'} hasTabularNumbers>{String(it.value)}</Text>
            <Text type="supporting">{it.label}</Text>
          </VStack>
        </Card>
      ))}
    </Grid>
  );
}
