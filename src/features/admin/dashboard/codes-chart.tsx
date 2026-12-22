'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import type { SeriesDay } from '@/shared/api/contracts/admin';
import { ChartLine } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';

// recharts is large and only the dashboard needs it
const SeriesChart = dynamic(() => import('./series-chart').then((x) => x.SeriesChart), { ssr: false, loading: () => <Skeleton height={260} /> });

export type SeriesKey = Exclude<keyof SeriesDay, 'date'>;
export type SeriesLine = { key: SeriesKey; name: string; color: string };

/** New and expired codes per day, 7/30/90 days, with totals in the legend. */
export function CodesChart({ className }: { className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  // a week reads best while the site is young; 30 and 90 are one click away
  const [days, setDays] = useState('7');
  const { data, error, loading } = useAdmin<{ days: SeriesDay[] }>(`/dashboard/series?days=${days}`);
  const rows = data?.days ?? [];
  const lines: SeriesLine[] = [{ key: 'codesNew', name: d.codesNew, color: 'var(--chart-1)' }, { key: 'codesExpired', name: d.codesExpired, color: 'var(--chart-2)' }, { key: 'copies', name: d.copies, color: 'var(--fg-subtle)' }];
  const totals = lines.map((l) => rows.reduce((n, r) => n + r[l.key], 0));
  const empty = !loading && !error && totals.every((n) => n === 0);
  return (
    <Panel
      id="codes-chart"
      className={className}
      title={d.chartTitle}
      subtitle={d.chartSub}
      actions={<SegmentedControl label={d.range} value={days} onChange={setDays} size="sm">{['7', '30', '90'].map((v) => <SegmentedControlItem key={v} value={v} label={d.days(Number(v))} />)}</SegmentedControl>}
      bodyClassName="px-5 pb-5"
    >
      <ul className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-small text-fg-muted">
        {lines.map((l, i) => (
          <li key={l.key} className="inline-flex items-center gap-2">
            <span className="h-1 w-4 rounded-full" style={{ background: l.color }} aria-hidden />
            {l.name}
            <strong className="font-semibold text-fg tabular-nums">{loading ? '…' : num(totals[i] ?? 0)}</strong>
          </li>
        ))}
      </ul>
      <div className="h-64">
        {loading ? <Skeleton height={256} /> : error ? <EmptyState icon={<ChartLine />} title={m.common.loadError} description={error} isCompact /> : empty ? <EmptyState icon={<ChartLine />} title={d.noData} isCompact /> : <SeriesChart rows={rows} lines={lines} title={d.chartTitle} dateLabel={d.found} />}
      </div>
    </Panel>
  );
}
