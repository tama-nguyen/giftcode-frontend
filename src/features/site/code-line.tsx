import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { Fragment } from 'react';
import type { CodeLabels, CodeRowView } from './code-row';
import { CopyButton } from './copy-button';
import { ExpiryCountdown } from './expiry-countdown';
import { FeedbackIcons } from './feedback-icons';
import { GameIcon, type IconSource } from './game-icon';
import { Gift } from '@/ui/icons/lucide';

/** A long code may wrap between its words ("26E7M_|GLORYCHAMPION", "Skin|Banner|Refresh"), not inside one. */
const breakable = (code: string) => code.split(/(?<=_)|(?<=[a-z\d])(?=[A-Z][a-z])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);

/** One code, the same on every page: the code in its own well with the two votes and Copy beside it, then
 * what it gives as small reward chips (a bulleted list on a white card read as a blank block, owner 2026-12-28). */
export function CodeLine({ row, labels, locale, redeemUrl, game }: { row: CodeRowView; labels: CodeLabels; locale: string; redeemUrl?: string | null; game?: IconSource }) {
  const { countdown } = row.expiry;
  return (
    <span data-code={row.code} className="block min-w-0">
      <VStack gap={1}>
        {game && (
          <HStack gap={1.5} align="center">
            <GameIcon game={game} px={20} />
            <Link href={`/${locale}/games/${game.slug}/codes`} type="supporting">{game.name}</Link>
          </HStack>
        )}
        <HStack gap={2} align="center" justify="between">
          <span className="min-w-0 flex-1">
            <Card variant="muted" padding={2}>
              <Text type="code" weight="semibold" hasStrikethrough={!row.live} color={row.live ? 'primary' : 'secondary'} wordBreak="break-word">{breakable(row.code)}</Text>
            </Card>
          </span>
          {row.live && (
            <HStack gap={1} align="center" className="shrink-0">
              {row.id && <FeedbackIcons giftcodeId={row.id} gameSlug={row.gameSlug} locale={locale} labels={labels} />}
              <CopyButton text={row.code} labels={labels} giftcodeId={row.id ?? undefined} gameSlug={row.gameSlug} locale={locale} redeemUrl={redeemUrl} size="sm" />
            </HStack>
          )}
        </HStack>
        {row.rewards.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {row.rewards.map((r, i) => <li key={i} className="min-w-0"><Token size="sm" label={r} icon={<Gift className="size-3.5" aria-hidden />} /></li>)}
          </ul>
        )}
        {countdown ? <ExpiryCountdown expiresAt={countdown.expiresAt} initial={row.expiry.text} template={countdown.template} /> : row.note && <Text type="supporting">{row.note}</Text>}
      </VStack>
    </span>
  );
}
