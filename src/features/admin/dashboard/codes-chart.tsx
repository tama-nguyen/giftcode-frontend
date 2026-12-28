'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { getSeries, type SeriesDay } from '@/shared/api/admin/dashboard';
import { ChartLine } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import type { SeriesChartProps, SeriesLineOf } from './series-chart';
import { num } from '../labels';

// recharts is large and only the dashboard needs it
const SeriesChart = dynamic<SeriesChartProps<SeriesDay>>(() => import('./series-chart').then((x) => x.SeriesChart), { ssr: false, loading: () => <Skeleton height={240} /> });

export type SeriesLine = SeriesLineOf<SeriesDay>;

/** A short coloured line, the legend mark of one series. */
const Swatch = ({ color }: { color: string }) => <svg width="16" height="4" aria-hidden><rect width="16" height="4" rx="2" fill={color} /></svg>;

/**
 * Daily series over 7/30/90 days with totals in the legend. Each chart draws series of the same
 * size only, so a small count is never flattened under a large one.
 */
function SeriesPanel({ id, title, subtitle, lines, days, onDaysChange, kind = 'area', className }: { id: string; title: string; subtitle: string; lines: SeriesLine[]; days: string; onDaysChange: (days: string) => void; kind?: 'area' | 'bar'; className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { data, error, loading } = useAdminQuery(['series', days], () => getSeries(Number(days)));
  const rows = data ?? [];
  const totals = lines.map((l) => rows.reduce((n, r) => n + r[l.key], 0));
  const empty = !loading && !error && totals.every((n) => n === 0);
  return (
    <Panel
      id={id}
      className={className}
      title={title}
      subtitle={subtitle}
      actions={<SegmentedControl label={d.range} value={days} onChange={onDaysChange} size="sm">{['7', '30', '90'].map((v) => <SegmentedControlItem key={v} value={v} label={d.days(Number(v))} />)}</SegmentedControl>}
    >
      <HStack as="ul" wrap="wrap" gap={6}>
        {lines.map((l, i) => (
          <HStack as="li" key={l.key} gap={2} vAlign="center">
            <Swatch color={l.color} />
            <Text type="supporting" color="secondary">{l.name}</Text>
            <Text weight="semibold" hasTabularNumbers>{loading ? '…' : num(totals[i] ?? 0)}</Text>
          </HStack>
        ))}
      </HStack>
      <VStack height={240}>
        {loading ? <Skeleton height={240} /> : error ? <EmptyState icon={<ChartLine />} title={m.common.loadError} description={error} isCompact /> : empty ? <EmptyState icon={<ChartLine />} title={d.noData} isCompact /> : <SeriesChart rows={rows} lines={lines} title={title} dateLabel={d.found} kind={kind} />}
      </VStack>
    </Panel>
  );
}

/** New and expired codes per day. */
export function CodesChart({ className }: { className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const [days, setDays] = useState('7');
  return <SeriesPanel id="codes-chart" className={className} title={d.chartTitle} subtitle={d.chartSub} days={days} onDaysChange={setDays} lines={[{ key: 'codesNew', name: d.codesNew, color: 'var(--chart-1)' }, { key: 'codesExpired', name: d.codesExpired, color: 'var(--chart-2)' }]} />;
}

/**
 * Copies, searches and redeem clicks per day, as bars: traffic is sparse, and a smoothed line
 * would invent values between days. The range is owned by the caller so the lists below follow it.
 */
export function UsageChart({ days, onDaysChange, className }: { days: string; onDaysChange: (days: string) => void; className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  return <SeriesPanel id="usage-chart" className={className} title={d.usageTitle} subtitle={d.usageSub} days={days} onDaysChange={onDaysChange} kind="bar" lines={[{ key: 'copies', name: d.copies, color: 'var(--chart-1)' }, { key: 'searches', name: d.searches, color: 'var(--chart-2)' }, { key: 'redeemClicks', name: d.redeemClicks, color: 'var(--chart-3)' }]} />;
}
