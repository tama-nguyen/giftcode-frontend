'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import type { Analytics } from '@/shared/api/contracts/admin';
import { BarChart3, SearchX } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { TableSkeleton } from '../shared/states';

/** A ranked list with a bar per row, scaled to the first row. */
function Ranked({ rows, empty, icon }: { rows: { label: string; value: number; extra?: string }[]; empty: string; icon: React.ReactNode }) {
  if (!rows.length) return <div className="pb-6"><EmptyState icon={icon} title={empty} isCompact /></div>;
  const max = Math.max(1, rows[0]!.value);
  return (
    <ol className="flex flex-col gap-2.5 px-5 pb-5">
      {rows.map((r, i) => (
        <li key={r.label} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 text-body">
          <span className="text-meta text-fg-subtle tabular-nums">{i + 1}</span>
          <span className="min-w-0">
            <span className="block truncate text-fg" title={r.label}>{r.label}</span>
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(4, (r.value / max) * 100)}%` }} /></span>
          </span>
          <span className="text-right font-semibold tabular-nums text-fg">{num(r.value)}{r.extra && <span className="block text-meta font-normal text-fg-muted">{r.extra}</span>}</span>
        </li>
      ))}
    </ol>
  );
}

/** Usage from /analytics (last 30 days): most copied games and searches that found nothing. */
export function TopLists() {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { data, loading } = useAdmin<Analytics>('/analytics?days=30');
  const games = (data?.games ?? []).slice(0, 8).map((g) => ({ label: g.slug, value: Number(g.copies), extra: `${num(g.redeems)} redeem` }));
  const zero = (data?.searchesWithoutResults ?? []).slice(0, 8).map((s) => ({ label: s.query, value: Number(s.n) }));
  return (
    <>
      <Panel id="top-games" className="xl:col-span-6" title={d.topGames} subtitle={d.days(30)}>{loading ? <TableSkeleton rows={5} /> : <Ranked rows={games} empty={d.noData} icon={<BarChart3 />} />}</Panel>
      <Panel id="zero-searches" className="xl:col-span-6" title={d.topSearches} subtitle={d.days(30)}>{loading ? <TableSkeleton rows={5} /> : <Ranked rows={zero} empty={d.noData} icon={<SearchX />} />}</Panel>
    </>
  );
}
