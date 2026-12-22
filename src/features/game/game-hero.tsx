import Image from 'next/image';
import { Button } from '@astryxdesign/core/Button';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { GameIcon } from '@/features/site/game-icon';
import { accentFor } from '@/lib/accent';
import { timeAgo } from '@/lib/format';
import { fill, type Locale, type Messages } from '@/lib/i18n';
import { platformName } from '@/lib/taxonomy';
import type { PublicGameDetail } from '@/shared/api/contracts/public';
import { BookOpen, ChevronRight, ExternalLink, Sparkles, Ticket } from '@/ui/icons/lucide';

/**
 * The game's key art behind a dimming overlay, so white text reads on any picture. Without a cover
 * the game's own colour fills in. Kept short on a phone: the first code must show at 375×667.
 */
export function GameHero({ g, locale, m, now }: { g: PublicGameDetail; locale: Locale; m: Messages; now: number }) {
  const live = g.codes.live.length;
  const newest = g.stats.newestPublishedAt;
  const by = [g.developer, g.publisher !== g.developer ? g.publisher : null].filter(Boolean).join(' · ');
  return (
    <section
      style={{ '--accent': accentFor(g.slug, g.accentColor), backgroundImage: 'radial-gradient(120% 140% at 15% 0%, color-mix(in oklab, var(--accent) 80%, var(--on-overlay)), var(--accent) 45%, color-mix(in oklab, var(--accent) 55%, var(--fg)))' } as CSSProperties}
      className="relative isolate overflow-hidden text-on-overlay"
    >
      {g.coverUrl && (
        <Image unoptimized src={g.coverUrl} alt={g.coverAlt ?? ''} width={1280} height={720} fetchPriority="high" decoding="async" referrerPolicy="no-referrer" data-testid="game-cover" className="absolute inset-0 size-full object-cover" />
      )}
      <span aria-hidden className="absolute inset-0 bg-overlay" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-r from-overlay via-overlay to-transparent" />

      <div className="shell relative pb-4 pt-3 sm:pb-8 sm:pt-5">
        <nav aria-label={m.breadcrumb} className="text-small text-on-overlay/80 max-sm:hidden">
          <ol className="flex min-w-0 items-center gap-1">
            <li><Link href={`/${locale}`} className="hover:text-on-overlay hover:underline">{m.home}</Link></li>
            <li className="flex items-center gap-1"><ChevronRight className="size-3.5" aria-hidden /><Link href={`/${locale}/games`} className="hover:text-on-overlay hover:underline">{m.games}</Link></li>
            <li aria-current="page" className="flex min-w-0 items-center gap-1"><ChevronRight className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{g.name}</span></li>
          </ol>
        </nav>
        <div className="flex items-center gap-3 sm:mt-5 sm:gap-6">
          <GameIcon game={g} px={112} eager className="size-14 shadow-float sm:size-28" />
          <div className="min-w-0">
            <h1 className="text-section font-bold leading-tight tracking-tight sm:text-title lg:text-display-num">{locale === 'vi' ? `Code ${g.name}` : `${g.name} ${m.codes}`}</h1>
            {g.tagline && <p className="mt-1 max-w-2xl text-body text-on-overlay/90 max-sm:hidden">{g.tagline}</p>}
            {by && <p className="mt-0.5 truncate text-small text-on-overlay/80">{by}</p>}
            {g.platforms.length > 0 && (
              <ul aria-label={m.platforms} className="mt-1.5 flex flex-wrap gap-1 max-sm:hidden">
                {g.platforms.map((p) => <li key={p} className="rounded-full bg-on-overlay/15 px-2 py-0.5 text-meta font-semibold ring-1 ring-on-overlay/25 ring-inset">{platformName(p)}</li>)}
              </ul>
            )}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-5">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small font-medium text-on-overlay">
            <span className="inline-flex items-center gap-1.5"><Ticket className="size-4" aria-hidden /><strong className="font-mono text-body tabular-nums">{live}</strong> {m.statLive}</span>
            {newest && <span className="inline-flex items-center gap-1.5 text-on-overlay/85"><Sparkles className="size-4" aria-hidden /><time dateTime={newest}>{fill(m.lastNewCode, { time: timeAgo(newest, m, now) })}</time></span>}
          </p>
          <div className="flex gap-2 sm:ml-auto">
            {g.redeemInstructions && <Button label={m.howToRedeem} href="#redeem" size="sm" variant="primary" icon={<BookOpen className="size-4" aria-hidden />} />}
            {g.officialRedeemUrl && <Button label={m.officialRedeem} href={g.officialRedeemUrl} target="_blank" rel="noopener nofollow" size="sm" variant="secondary" endContent={<ExternalLink className="size-3.5" aria-hidden />} />}
          </div>
        </div>
      </div>
    </section>
  );
}
