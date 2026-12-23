import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import type { Locale } from '@/lib/i18n';
import type { CodeRowView } from '@/features/site/code-row';
import { CopyButton } from '@/features/site/copy-button';
import { ExpiryCountdown } from '@/features/site/expiry-countdown';
import { GameIcon, type IconSource } from '@/features/site/game-icon';

type Labels = { copy: string; copied: string; failed: string; copiedToast?: string; openRedeem?: string };

/**
 * Codes that end first, as small cards in a row: the game, the code, how long it has left and Copy.
 * The full rows with rewards are in the list below.
 */
export function ExpiringSoon({ rows, games, labels, locale }: { rows: CodeRowView[]; games: Map<string, IconSource>; labels: Labels; locale: Locale }) {
  return (
    <Grid columns={{ minWidth: 240, max: 3 }} columnGap={4} rowGap={4}>
      {rows.map((r) => {
        const game = games.get(r.gameSlug);
        return (
          <Card key={`${r.gameSlug}-${r.code}`} padding={4}>
            <VStack gap={3}>
              {game && (
                <HStack gap={2} align="center">
                  <GameIcon game={game} px={24} />
                  <Link href={`/${locale}/games/${game.slug}/codes`} type="supporting" weight="semibold" color="primary">{game.name}</Link>
                </HStack>
              )}
              <Text type="code" size="sm" weight="medium" wordBreak="break-all">{r.code}</Text>
              <HStack gap={2} align="center" justify="between" wrap="wrap">
                {r.expiry.countdown
                  ? <ExpiryCountdown expiresAt={r.expiry.countdown.expiresAt} initial={r.expiry.text} template={r.expiry.countdown.template} />
                  : <Text type="supporting">{r.expiry.text}</Text>}
                <CopyButton text={r.code} labels={labels} giftcodeId={r.id ?? undefined} gameSlug={r.gameSlug} locale={locale} size="sm" />
              </HStack>
            </VStack>
          </Card>
        );
      })}
    </Grid>
  );
}
