import { Badge } from '@astryxdesign/core/Badge';
import { HStack } from '@astryxdesign/core/HStack';
import { Card } from '@astryxdesign/core/Card';
import { InfoTip } from '@astryxdesign/core/InfoTip';
import { Link } from '@astryxdesign/core/Link';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import type { ReactNode } from 'react';
import { expiryText, isFresh, timeAgo, workedShare } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { PublicCode, PublicReward } from '@/shared/api/contracts/public';
import { CopyButton } from './copy-button';
import { ExpiryCountdown } from './expiry-countdown';
import { GameIcon, type IconSource } from './game-icon';
import { RewardLine, type RewardView } from './reward-line';

/**
 * One code as a row, the same on every page (docs/FRONTEND.md 2b.1). Every word is worked out on
 * the server so the HTML and the hydrated page agree.
 */
export interface CodeRowView {
  id: string | null;
  code: string;
  gameSlug: string;
  live: boolean;
  isNew: boolean;
  /** structured rewards when the API sends them (game page, search) */
  rewardItems: RewardView[];
  /** reward text for lists that only have text (latest, home) */
  rewards: string | null;
  /** "Còn hạn" (verified) or "Chưa xác minh" etc., shown under Copy */
  status: { label: string; verified: boolean };
  /** "Hết hạn sau 2 ngày" etc.; `countdown` in the last 24 hours, so the row can tick */
  expiry: { text: string; countdown: { expiresAt: string; template: string } | null };
  posted: string | null;
  worked: string | null;
  /** source and last check, shown in an info tip on the game page */
  detail: string[];
}

type RowWords = Pick<Messages, 'noExpiryKnown' | 'expiresIn' | 'expiresLeftHours' | 'expiresLeftDays' | 'expiredOn' | 'postedAgo' | 'justNow' | 'minutesAgo' | 'hoursAgo' | 'daysAgo' | 'workedScore' | 'lastChecked' | 'sourceLabel' | 'status_ACTIVE' | 'status_ANNOUNCED' | 'status_UNKNOWN' | 'status_EXPIRED'>;

const COUNTDOWN_HOURS = 24;

export const rewardsText = (rewards: PublicReward[], locale: Locale): string | null =>
  rewards.length ? rewards.map((r) => (r.quantity ? `${r.itemName} ×${r.quantity.toLocaleString(locale)}` : r.itemName)).join(' · ') : null;

export const rewardViews = (rewards: PublicReward[], locale: Locale): RewardView[] =>
  rewards.map((r) => ({ name: r.itemName, qty: r.quantity ? r.quantity.toLocaleString(locale) : null, category: r.category ?? null, iconUrl: r.iconUrl ?? null }));

function base(code: { code: string; status: string; publishedAt?: string | null; expiresAt: string | null }, locale: Locale, m: RowWords, now: number) {
  const live = code.status !== 'EXPIRED';
  const ex = expiryText(code.expiresAt, locale, m, now);
  const left = code.expiresAt ? Date.parse(code.expiresAt) - now : Number.POSITIVE_INFINITY;
  return {
    code: code.code,
    live,
    status: { label: m[`status_${code.status}` as 'status_ACTIVE'] ?? m.status_ACTIVE, verified: code.status === 'ACTIVE' },
    isNew: live && !!code.publishedAt && isFresh(code.publishedAt, now),
    // no date known: say nothing rather than "Chưa rõ hạn dùng" (owner, 2026-12-23)
    expiry: { text: code.expiresAt ? ex.text : '', countdown: live && code.expiresAt && left > 0 && left <= COUNTDOWN_HOURS * 3_600_000 ? { expiresAt: code.expiresAt, template: m.expiresIn } : null },
    posted: code.publishedAt ? fill(m.postedAgo, { time: timeAgo(code.publishedAt, m, now) }) : null,
  };
}

/** A code from a list that only knows the reward as text (latest, home). */
export function rowFromListed(c: { id?: string; gameSlug: string; code: string; status: string; publishedAt?: string | null; expiresAt: string | null; rewards: string | null }, locale: Locale, m: RowWords, now: number): CodeRowView {
  return { ...base(c, locale, m, now), id: c.id ?? null, gameSlug: c.gameSlug, rewardItems: [], rewards: c.rewards, worked: null, detail: [] };
}

/** A code on its game page, with votes and source. */
export function rowFromPublic(c: Pick<PublicCode, 'id' | 'code' | 'expiresAt' | 'rewards' | 'lastVerifiedAt'> & { status: string; publishedAt: string | null } & Partial<Pick<PublicCode, 'sources' | 'feedback'>>, gameSlug: string, locale: Locale, m: RowWords, now: number): CodeRowView {
  const b = base(c, locale, m, now);
  const share = b.live && c.feedback ? workedShare(c.feedback) : null;
  const src = c.sources?.[0];
  return {
    ...b,
    id: c.id,
    gameSlug,
    rewardItems: rewardViews(c.rewards, locale),
    rewards: rewardsText(c.rewards, locale),
    worked: share ? fill(m.workedScore, { pct: share.pct, n: share.n }) : null,
    detail: [src ? `${m.sourceLabel}: ${src.label}` : null, c.lastVerifiedAt ? `${m.lastChecked} ${timeAgo(c.lastVerifiedAt, m, now)}` : null].filter((x): x is string => !!x),
  };
}

type Labels = { copy: string; copied: string; failed: string; copiedToast?: string; openRedeem?: string; newBadge: string; noReward: string; expired: string; details: string };

/** What you get: one line per reward with the item's own icon (or a quiet one for its kind), plain text, no colour. */
function Rewards({ r, labels }: { r: CodeRowView; labels: Labels }) {
  if (r.rewardItems.length === 0) return <Text color={r.live ? 'primary' : 'secondary'}>{r.rewards ?? labels.noReward}</Text>;
  return (
    <VStack gap={1}>
      {r.rewardItems.map((it) => <RewardLine key={`${it.name}-${it.qty}`} reward={it} isMuted={!r.live} />)}
    </VStack>
  );
}

/** The game a code belongs to, on pages that mix games: icon and name, linked to its codes. */
function GameLine({ game, locale }: { game: IconSource; locale: Locale }) {
  return (
    <HStack gap={2} align="center">
      <GameIcon game={game} px={24} />
      <Link href={`/${locale}/games/${game.slug}/codes`} type="supporting" weight="semibold">{game.name}</Link>
    </HStack>
  );
}

/** The code's state: a countdown in its last day, otherwise a dot and a word ("Còn hạn", "Chưa xác minh"). */
function State({ r, labels }: { r: CodeRowView; labels: Labels }) {
  if (!r.live) return <Badge variant="neutral" label={labels.expired} />;
  if (r.expiry.countdown) return <ExpiryCountdown expiresAt={r.expiry.countdown.expiresAt} initial={r.expiry.text} template={r.expiry.countdown.template} />;
  return <HStack gap={1.5} align="center"><StatusDot variant={r.status.verified ? 'success' : 'neutral'} label={r.status.label} /><Text type="supporting">{r.status.label}</Text></HStack>;
}

/**
 * The rows themselves, the way Prydwen lists codes (docs/FRONTEND.md 2b.1): the code in bold with
 * Copy on its right, when it came and when it ends, the rewards, then the state with `actions`
 * (votes on the game page) at the end. Each code is its own card, a step above whatever holds
 * the list, with space between cards instead of rules (docs/FRONTEND.md 2b.1). Only Copy shares a line with text, so nothing squeezes
 * the rewards on a phone.
 */
export function CodeRows({ rows, labels, locale, redeemUrl, actions, games }: { rows: CodeRowView[]; labels: Labels; locale: Locale; redeemUrl?: string | null; actions?: (row: CodeRowView) => ReactNode; /** on pages mixing games: each card starts with its game's icon and name, linked */ games?: Map<string, IconSource> }) {
  return (
    <VStack gap={3}>
      {rows.map((r) => {
        const meta = [r.posted, r.expiry.countdown ? null : r.expiry.text, r.worked].filter(Boolean).join(' · ');
        const extra = r.live ? actions?.(r) : null;
        return (
          <Card key={`${r.gameSlug}-${r.code}`} padding={5}>
              <span data-code={r.code} className="block">
                <VStack gap={3}>
                  {games?.get(r.gameSlug) && <GameLine game={games.get(r.gameSlug)!} locale={locale} />}
                  <HStack gap={3} align="start" justify="between">
                    <VStack gap={0.5} className="min-w-0 flex-1">
                      <HStack gap={2} align="center" wrap="wrap">
                        <Text type="code" size="lg" weight="bold" hasStrikethrough={!r.live} color={r.live ? 'primary' : 'secondary'} wordBreak="break-all">{r.code}</Text>
                        {r.isNew && <Token label={labels.newBadge} size="sm" />}
                      </HStack>
                      <HStack gap={1} align="center" wrap="wrap">
                        {meta && <Text type="supporting">{meta}</Text>}
                        {r.detail.length > 0 && <InfoTip label={labels.details} size="xsm" content={<VStack gap={0.5}>{r.detail.map((d) => <Text key={d} type="supporting">{d}</Text>)}</VStack>} />}
                      </HStack>
                    </VStack>
                    {r.live && <span className="shrink-0"><CopyButton text={r.code} labels={labels} giftcodeId={r.id ?? undefined} gameSlug={r.gameSlug} locale={locale} redeemUrl={redeemUrl} size="sm" /></span>}
                  </HStack>
                  <Rewards r={r} labels={labels} />
                  <HStack gap={2} align="center" justify="between">
                    <State r={r} labels={labels} />
                    {extra && <span className="shrink-0">{extra}</span>}
                  </HStack>
                </VStack>
              </span>
          </Card>
        );
      })}
    </VStack>
  );
}

export const rowLabels = (m: Messages) => ({ copy: m.copy, copied: m.copied, failed: m.copyFailed, copiedToast: m.copiedToast, openRedeem: m.openRedeem, newBadge: m.newBadge, noReward: m.noReward, expired: m.status_EXPIRED, details: m.codeDetails });
