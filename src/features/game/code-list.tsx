import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import type { Locale, Messages } from '@/lib/i18n';
import { CalendarDays, Plus, SearchX, TicketX } from '@/ui/icons/lucide';
import type { CodeGroup } from './model/code-view';
import { GameCodeCard } from './game-code-card';

/** The list under the toolbar: one heading per Vietnam calendar day, cards in a one- or two-column grid. */
export function CodeGroups({ groups, gameSlug, locale, m, redeemUrl }: { groups: CodeGroup[]; gameSlug: string; locale: Locale; m: Messages; redeemUrl: string | null }) {
  let n = 0;
  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <section key={g.key} aria-labelledby={`day-${g.key}`}>
          <h3 id={`day-${g.key}`} data-day-group className="mb-3 flex items-center gap-2 text-small font-semibold uppercase tracking-wide text-fg-muted">
            <CalendarDays className="size-4" aria-hidden />{g.label}
            <span className="font-mono font-medium normal-case tabular-nums text-fg-subtle">· {g.items.length}</span>
          </h3>
          <ul className="grid gap-4 2xl:grid-cols-2">
            {g.items.map((c) => <GameCodeCard key={c.id} c={c} gameSlug={gameSlug} locale={locale} m={m} redeemUrl={redeemUrl} index={n++} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** No live code: say so and point at the expired tab and the submit form instead of a blank space. */
export function NoLiveCodes({ expiredHref, submitHref, m }: { expiredHref: string; submitHref: string; m: Messages }) {
  return (
    <div className="rounded-card border border-dashed border-border-strong bg-surface py-6">
      <EmptyState icon={<TicketX className="size-8" aria-hidden />} title={m.noLiveTitle} description={m.noLiveBody} headingLevel={3}
        actions={<div className="flex flex-wrap justify-center gap-2"><Button label={m.seeExpired} href={expiredHref} variant="primary" /><Button label={m.submit} href={submitHref} variant="secondary" icon={<Plus className="size-4" aria-hidden />} /></div>} />
    </div>
  );
}

export function NoMatch({ resetHref, m }: { resetHref: string; m: Messages }) {
  return (
    <div className="rounded-card border border-dashed border-border-strong bg-surface py-6">
      <EmptyState icon={<SearchX className="size-8" aria-hidden />} title={m.noMatch} description={m.noMatchBody} headingLevel={3} actions={<Button label={m.resetFilters} href={resetHref} variant="secondary" />} />
    </div>
  );
}
