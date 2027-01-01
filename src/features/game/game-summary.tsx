import { Text } from '@astryxdesign/core/Text';
import type { Locale, Messages } from '@/lib/i18n';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { summaryParts } from './model/summary';

/** What a searcher asks about this game, in one line from its code data. Sits under the code list. */
export function GameSummary({ g, locale, m }: { g: PublicGameDetail; locale: Locale; m: Messages }) {
  const parts = summaryParts(g, locale, m);
  return parts.length > 0 && <Text as="p" display="block" type="supporting">{parts.join(' · ')}</Text>;
}
