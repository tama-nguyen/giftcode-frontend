import { Button } from '@astryxdesign/core/Button';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Card } from '@astryxdesign/core/Card';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { timeAgo } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { CodeRows, rowFromListed, rowLabels, type CodeRowView } from './code-row';
import { GameIcon, type IconSource } from './game-icon';

/** A code from a cross-game list (latest, search, home). */
export interface ListedCode { id?: string; gameSlug: string; gameName: string; code: string; status: string; publishedAt?: string | null; expiresAt: string | null; rewards: string | null }

export interface GameCodeGroup {
  game: IconSource;
  count: number;
  newest: string | null;
  rows: CodeRowView[];
  more: number;
}

/**
 * Cross-game lists group by game, newest game first: a player looks for their game, not for a code
 * among fifty others. Each group shows its newest `perGame` codes and links to the game page for the rest.
 */
export function groupByGame(items: ListedCode[], games: Map<string, IconSource>, locale: Locale, m: Messages, now: number, perGame = 3): GameCodeGroup[] {
  const order: string[] = [];
  const bySlug = new Map<string, ListedCode[]>();
  for (const c of items) {
    if (!bySlug.has(c.gameSlug)) { bySlug.set(c.gameSlug, []); order.push(c.gameSlug); }
    bySlug.get(c.gameSlug)!.push(c);
  }
  return order.map((slug) => {
    const codes = bySlug.get(slug)!;
    const first = codes[0]!;
    const newestAt = codes.map((c) => c.publishedAt).filter((x): x is string => !!x).sort().at(-1) ?? null;
    return {
      game: games.get(slug) ?? { slug, name: first.gameName },
      count: codes.length,
      newest: newestAt ? fill(m.groupNewest, { time: timeAgo(newestAt, m, now) }) : null,
      rows: codes.slice(0, perGame).map((c) => rowFromListed(c, locale, m, now)),
      more: Math.max(0, codes.length - perGame),
    };
  });
}

function GroupSection({ g, locale, m }: { g: GameCodeGroup; locale: Locale; m: Messages }) {
  const href = `/${locale}/games/${g.game.slug}/codes`;
  return (
    <Card variant="muted" padding={4}>
      <VStack gap={2}>
        <HStack gap={3} align="center">
          <GameIcon game={g.game} px={40} />
          <VStack gap={0.5} className="min-w-0 flex-1">
            <Heading level={3} maxLines={1}><Link href={href}>{g.game.name}</Link></Heading>
            <Text type="supporting">{[fill(m.groupNewCodes, { n: g.count }), g.newest].filter(Boolean).join(' · ')}</Text>
          </VStack>
          <Button label={m.viewAll} href={href} variant="ghost" size="sm" />
        </HStack>
        <CodeRows rows={g.rows} labels={rowLabels(m)} locale={locale} />
        {g.more > 0 && <HStack justify="start"><Button label={fill(m.moreCodes, { n: g.more })} href={href} variant="ghost" size="sm" /></HStack>}
      </VStack>
    </Card>
  );
}

/**
 * Game groups in a grid that reflows from one column on a phone to three on a wide screen. The
 * column count never exceeds the number of groups, so a lone game spans the full width instead of
 * sitting in a narrow card.
 */
export function CodesByGame({ groups, locale, m }: { groups: GameCodeGroup[]; locale: Locale; m: Messages }) {
  return (
    <Grid columns={{ minWidth: 340, max: Math.max(1, Math.min(groups.length, 3)) }} gap={4}>
      {groups.map((g) => <GroupSection key={g.game.slug} g={g} locale={locale} m={m} />)}
    </Grid>
  );
}
