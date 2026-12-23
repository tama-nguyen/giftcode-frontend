import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { CodeRows, rowLabels, type CodeRowView } from '@/features/site/code-row';
import type { RewardTotals } from './model/code-view';
import type { Locale, Messages } from '@/lib/i18n';
import { Flag, Plus, SearchX, TicketX } from '@/ui/icons/lucide';

/** One page of the game's codes: known rewards first, then the rest, each group in its own card. `totals` count every page. */
export function CodeList({ rows, totals, locale, m, redeemUrl }: { rows: CodeRowView[]; totals: RewardTotals | null; locale: Locale; m: Messages; redeemUrl: string | null }) {
  const groups = [
    { id: 'with-reward', label: m.groupWithReward, count: totals?.withReward ?? null, rows: rows.filter((r) => r.rewards.length > 0) },
    { id: 'code-only', label: m.groupCodeOnly, count: totals?.codeOnly ?? null, rows: rows.filter((r) => r.rewards.length === 0) },
  ].filter((g) => g.rows.length > 0);
  return (
    <VStack gap={5}>
      <Text type="supporting" role="note"><Flag className="inline size-4" aria-hidden /> {m.reportHint}</Text>
      {groups.map((g) => (
        <VStack key={g.id} gap={2} as="section" aria-labelledby={g.id}>
          <span data-reward-group id={g.id}><Text type="supporting" weight="semibold" hasTabularNumbers>{g.count === null ? g.label : `${g.label} · ${g.count}`}</Text></span>
          <CodeRows rows={g.rows} labels={rowLabels(m)} locale={locale} redeemUrl={redeemUrl} />
        </VStack>
      ))}
    </VStack>
  );
}

/** No live code: say so and point at the expired tab and the submit form instead of a blank space. */
export function NoLiveCodes({ expiredHref, submitHref, m }: { expiredHref: string; submitHref: string; m: Messages }) {
  return (
    <Section padding={6}>
      <EmptyState icon={<TicketX className="size-8" aria-hidden />} title={m.noLiveTitle} description={m.noLiveBody} headingLevel={3}
        actions={<HStack gap={2} wrap="wrap" justify="center"><Button label={m.seeExpired} href={expiredHref} variant="primary" /><Button label={m.submit} href={submitHref} variant="secondary" icon={<Plus className="size-4" aria-hidden />} /></HStack>} />
    </Section>
  );
}

export function NoMatch({ resetHref, m }: { resetHref: string; m: Messages }) {
  return (
    <Section padding={6}>
      <EmptyState icon={<SearchX className="size-8" aria-hidden />} title={m.noMatch} description={m.noMatchBody} headingLevel={3} actions={<Button label={m.resetFilters} href={resetHref} variant="secondary" />} />
    </Section>
  );
}
