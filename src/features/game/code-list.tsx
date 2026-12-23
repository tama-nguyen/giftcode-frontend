import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { HStack } from '@astryxdesign/core/HStack';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { CodeRows, rowLabels } from '@/features/site/code-row';
import type { Locale, Messages } from '@/lib/i18n';
import { Flag, Plus, SearchX, TicketX } from '@/ui/icons/lucide';
import { FeedbackIcons } from './feedback-icons';
import type { CodeRowGroup } from './model/code-view';

/**
 * The game's codes in one section: a quiet label per Vietnam calendar day, then that day's rows.
 * Rows are the shared code rows, plus the vote buttons that only make sense on the game page.
 */
export function CodeGroups({ groups, gameSlug, locale, m, redeemUrl }: { groups: CodeRowGroup[]; gameSlug: string; locale: Locale; m: Messages; redeemUrl: string | null }) {
  const labels = rowLabels(m);
  const votes = { group: m.feedbackLabel, worked: m.worked, failed: m.reportExpired, thanks: m.thanks };
  return (
    <VStack gap={8}>
        <Text type="supporting" role="note"><Flag className="inline size-4" aria-hidden /> {m.reportHint}</Text>
        {groups.map((g) => (
          <VStack key={g.key} gap={3} as="section" aria-labelledby={`day-${g.key}`}>
            <span data-day-group id={`day-${g.key}`}>
              <HStack gap={1.5} align="center">
                <Text weight="semibold" color="secondary">{g.label}</Text>
                <Text type="supporting" hasTabularNumbers>{`· ${g.rows.length}`}</Text>
              </HStack>
            </span>
            <CodeRows rows={g.rows} labels={labels} locale={locale} redeemUrl={redeemUrl}
              actions={(r) => (r.id ? <FeedbackIcons giftcodeId={r.id} gameSlug={gameSlug} locale={locale} labels={votes} /> : null)} />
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
