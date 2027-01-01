import { formatDate } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { ChangelogDay, PublicGameDetail } from '@/shared/api/contracts/public';

const MAIN_REWARDS = 3;

/** The one line under the game's name, built only from its code data; a part without data is left out. */
export function summaryParts(g: Pick<PublicGameDetail, 'name' | 'codes' | 'stats' | 'activity'>, locale: Locale, m: Messages): string[] {
  const live = g.codes.live.length;
  const added = g.activity.changelog.find((d) => d.addedCount > 0);
  const rewards = g.stats.topRewards.slice(0, MAIN_REWARDS).map((r) => r.itemName).join(', ');
  return [
    live > 0 ? fill(m.summaryLive, { n: live, name: g.name }) : null,
    added ? fill(m.summaryNew, { n: added.addedCount, date: formatDate(added.date, locale) }) : null,
    rewards ? fill(m.summaryRewards, { rewards }) : null,
  ].filter((part): part is string => part !== null);
}

/** "added 3 codes: A, B, C; 2 codes expired" */
export function changelogText(day: ChangelogDay, m: Messages): string {
  let codes = day.added.join(', ');
  if (day.addedCount > day.added.length) codes = fill(m.historyMore, { codes, n: day.addedCount - day.added.length });
  return [
    day.addedCount > 0 ? fill(m.historyAdded, { n: day.addedCount, codes }) : null,
    day.expiredCount > 0 ? fill(m.historyExpired, { n: day.expiredCount }) : null,
  ].filter(Boolean).join('; ');
}
