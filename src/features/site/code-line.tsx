import { HStack } from '@astryxdesign/core/HStack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Fragment } from 'react';
import type { CodeLabels, CodeRowView } from './code-row';
import { CopyButton } from './copy-button';
import { ExpiryCountdown } from './expiry-countdown';
import { FeedbackIcons } from './feedback-icons';
import { GameIcon, type IconSource } from './game-icon';

/** A long code may wrap between its words ("26E7M_|GLORYCHAMPION", "Skin|Banner|Refresh"), not inside one. */
const breakable = (code: string) => code.split(/(?<=_)|(?<=[a-z\d])(?=[A-Z][a-z])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>);

/** One code on one line, the same on every page: the code with its two votes and Copy, then what it gives,
 * one bullet per item across the full width. A plain list: Astryx ListItem is padded like a menu row, too tall here. */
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
            <Text type="code" size="sm" weight="medium" hasStrikethrough={!row.live} color={row.live ? 'primary' : 'secondary'} wordBreak="break-word">{breakable(row.code)}</Text>
          </span>
          {row.live && (
            <HStack gap={1} align="center" className="shrink-0">
              {row.id && <FeedbackIcons giftcodeId={row.id} gameSlug={row.gameSlug} locale={locale} labels={labels} />}
              <CopyButton text={row.code} labels={labels} giftcodeId={row.id ?? undefined} gameSlug={row.gameSlug} locale={locale} redeemUrl={redeemUrl} size="sm" />
            </HStack>
          )}
        </HStack>
        {row.rewards.length > 0 && (
          <ul className="list-disc space-y-0.5 pl-4">
            {row.rewards.map((r, i) => <li key={i}><Text type="supporting" wordBreak="break-word">{r}</Text></li>)}
          </ul>
        )}
        {countdown ? <ExpiryCountdown expiresAt={countdown.expiresAt} initial={row.expiry.text} template={countdown.template} /> : row.note && <Text type="supporting">{row.note}</Text>}
      </VStack>
    </span>
  );
}
