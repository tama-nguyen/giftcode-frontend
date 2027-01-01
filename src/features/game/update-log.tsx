import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { formatDate } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { GameActivity } from '@/shared/api/contracts/public';
import { Block } from './block';
import { changelogText } from './model/summary';

/** What changed on which day. `modified` is the page's structured-data date, so the reader sees the same one. */
export function UpdateLog({ activity, modified, locale, m }: { activity: GameActivity; modified: string; locale: Locale; m: Messages }) {
  if (activity.changelog.length === 0) return null;
  return (
    <Block id="history-title" anchor="history" title={m.historyTitle}>
      <VStack gap={2}>
        <Text type="supporting">
          {[fill(m.historyUpdated, { date: formatDate(modified, locale) }), activity.cadenceDays ? fill(m.cadence, { n: activity.cadenceDays }) : null].filter(Boolean).join(' ')}
        </Text>
        {activity.changelog.map((day) => (
          <Text key={day.date} as="p" display="block" wordBreak="break-word">
            <Text weight="semibold" hasTabularNumbers>{formatDate(day.date, locale)}</Text>{` — ${changelogText(day, m)}`}
          </Text>
        ))}
      </VStack>
    </Block>
  );
}
