import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { expiryText, workedShare } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import type { PublicCode, PublicReward } from '@/shared/api/contracts/public';
import { CodeLine } from './code-line';
import type { CopyLabels } from './copy-button';
import type { FeedbackLabels } from './feedback-icons';
import type { IconSource } from './game-icon';

/**
 * One code as its line shows it, the same on every page (docs/FRONTEND.md 2b.1). Every word is worked out
 * on the server so the HTML and the hydrated page agree. There is no "new" or "posted … ago": the API's
 * `publishedAt` is when the code was added here, not when the game released it.
 */
export interface CodeRowView {
  id: string | null;
  code: string;
  gameSlug: string;
  live: boolean;
  /** one entry per item, "Nguyên Thạch ×60"; empty when no source names a reward */
  rewards: string[];
  /** "Hết hạn sau 2 ngày" etc.; `countdown` in the last 24 hours, so the line can tick */
  expiry: { text: string; countdown: { expiresAt: string; template: string } | null };
  /** expiry, "not verified" and the share of visitors it worked for, whichever are known */
  note: string | null;
}

type RowWords = Pick<Messages, 'noExpiryKnown' | 'expiresIn' | 'expiresLeftHours' | 'expiresLeftDays' | 'expiredOn' | 'workedScore' | 'status_UNKNOWN'>;

const COUNTDOWN_HOURS = 24;

export const rewardLines = (rewards: PublicReward[], locale: Locale): string[] =>
  rewards.map((r) => (r.quantity ? `${r.itemName} ×${r.quantity.toLocaleString(locale)}` : r.itemName));

function base(code: { code: string; status: string; expiresAt: string | null }, locale: Locale, m: RowWords, now: number, worked: string | null = null) {
  const live = code.status !== 'EXPIRED';
  const left = code.expiresAt ? Date.parse(code.expiresAt) - now : Number.POSITIVE_INFINITY;
  // no date known: say nothing rather than "Chưa rõ hạn dùng" (owner, 2026-12-23)
  const text = code.expiresAt ? expiryText(code.expiresAt, locale, m, now).text : '';
  return {
    code: code.code,
    live,
    expiry: { text, countdown: live && code.expiresAt && left > 0 && left <= COUNTDOWN_HOURS * 3_600_000 ? { expiresAt: code.expiresAt, template: m.expiresIn } : null },
    note: [text, code.status === 'UNKNOWN' ? m.status_UNKNOWN : null, worked].filter(Boolean).join(' · ') || null,
  };
}

/** A code from a list that mixes games (latest, home). */
export function rowFromListed(c: { id?: string; gameSlug: string; code: string; status: string; expiresAt: string | null; rewards: PublicReward[] }, locale: Locale, m: RowWords, now: number): CodeRowView {
  return { ...base(c, locale, m, now), id: c.id ?? null, gameSlug: c.gameSlug, rewards: rewardLines(c.rewards, locale) };
}

/** A code on its game page or in search results, with votes when known. */
export function rowFromPublic(c: Pick<PublicCode, 'id' | 'code' | 'expiresAt' | 'rewards'> & { status: string } & Partial<Pick<PublicCode, 'feedback'>>, gameSlug: string, locale: Locale, m: RowWords, now: number): CodeRowView {
  const share = c.status !== 'EXPIRED' && c.feedback ? workedShare(c.feedback) : null;
  return { ...base(c, locale, m, now, share && fill(m.workedScore, { pct: share.pct, n: share.n })), id: c.id, gameSlug, rewards: rewardLines(c.rewards, locale) };
}

export type CodeLabels = CopyLabels & FeedbackLabels;

/**
 * Each code in its own card: a single column on a phone, two from a tablet. One card around all of them left
 * a blank half beside a lone code. `games`: on pages mixing games, each card names its game.
 */
export function CodeRows({ rows, labels, locale, redeemUrl, games }: { rows: CodeRowView[]; labels: CodeLabels; locale: Locale; redeemUrl?: string | null; games?: Map<string, IconSource> }) {
  return (
    <Grid columns={{ minWidth: 320, max: 2 }} columnGap={3} rowGap={3}>
      {rows.map((r) => (
        <Card key={`${r.gameSlug}-${r.code}`} padding={4}>
          <CodeLine row={r} labels={labels} locale={locale} redeemUrl={redeemUrl} game={games?.get(r.gameSlug)} />
        </Card>
      ))}
    </Grid>
  );
}

export const rowLabels = (m: Messages): CodeLabels => ({ copy: m.copy, copied: m.copied, failed: m.copyFailed, copiedToast: m.copiedToast, openRedeem: m.openRedeem, feedback: m.feedbackLabel, worked: m.worked, reportExpired: m.reportExpired, thanks: m.thanks });
