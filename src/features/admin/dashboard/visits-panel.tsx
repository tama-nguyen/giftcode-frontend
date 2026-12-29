'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Table, pixel, type TableColumn } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { getVisits, type Visits } from '@/shared/api/admin/analytics';
import { ChartLine, Globe } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { LoadError, TableSkeleton } from '../shared/states';
import { countryFlag, countryName } from './country';
import type { SeriesChartProps } from './series-chart';

type Day = Visits['perDay'][number];
type CountryRow = { country: string; name: string; visitors: number; views: number; share: number };

const SeriesChart = dynamic<SeriesChartProps<Day>>(() => import('./series-chart').then((x) => x.SeriesChart), { ssr: false, loading: () => <Skeleton height={240} /> });
const COUNTRIES = 10;

/**
 * Page views and visitors per day, then visitors by country, as on the Betel dashboard. A visitor is
 * one hashed address on one day, so the country shares add up to the visitors of the range.
 */
export function VisitsPanel() {
  const { m, locale } = useAdminI18n();
  const d = m.dashboard;
  const [days, setDays] = useState('7');
  const { data, error, loading, reload } = useAdminQuery(['visits', days], () => getVisits(Number(days)));
  const lines = [{ key: 'views', name: d.views, color: 'var(--chart-1)' }, { key: 'visitors', name: d.visitors, color: 'var(--chart-2)' }] as const;
  const total = data?.countries.reduce((n, c) => n + c.visitors, 0) ?? 0;
  const rows: CountryRow[] = (data?.countries ?? []).slice(0, COUNTRIES).map((c) => ({ ...c, name: countryName(c.country, locale), share: total ? Math.round((c.visitors / total) * 100) : 0 }));
  const columns: TableColumn<CountryRow>[] = [
    {
      key: 'name',
      header: d.country,
      renderCell: (c) => (
        <VStack gap={1}>
          <HStack gap={2} vAlign="center"><Text aria-hidden>{countryFlag(c.country)}</Text><Text weight="medium">{c.name}</Text></HStack>
          <ProgressBar label={`${c.name} ${c.share}%`} isLabelHidden value={c.share} max={100} />
        </VStack>
      ),
    },
    { key: 'visitors', header: d.visitors, align: 'end', width: pixel(96), renderCell: (c) => <Text weight="semibold" hasTabularNumbers>{num(c.visitors)}</Text> },
    { key: 'views', header: d.views, align: 'end', width: pixel(96), renderCell: (c) => <Text color="secondary" hasTabularNumbers>{num(c.views)}</Text> },
    { key: 'share', header: d.share, align: 'end', width: pixel(72), renderCell: (c) => <Text color="secondary" hasTabularNumbers>{c.share}%</Text> },
  ];
  const range = <SegmentedControl label={d.range} value={days} onChange={setDays} size="sm">{['7', '30', '90'].map((v) => <SegmentedControlItem key={v} value={v} label={d.days(Number(v))} />)}</SegmentedControl>;
  if (error) return <LoadError text={error} onRetry={reload} />;
  const empty = !loading && !data?.views;
  return (
    <div className="grid items-stretch gap-4 xl:grid-cols-12">
      <Panel id="visits-chart" className="xl:col-span-7" title={d.visitsTitle} subtitle={d.visitsSub} actions={range}>
        <HStack as="ul" wrap="wrap" gap={6}>
          {lines.map((l) => (
            <HStack as="li" key={l.key} gap={2} vAlign="center">
              <svg width="16" height="4" aria-hidden><rect width="16" height="4" rx="2" fill={l.color} /></svg>
              <Text type="supporting" color="secondary">{l.name}</Text>
              <Text weight="semibold" hasTabularNumbers>{loading || !data ? '…' : num(data[l.key])}</Text>
            </HStack>
          ))}
          {data && data.botViews > 0 && <HStack as="li"><Text type="supporting" color="secondary">{d.botsLeftOut(num(data.botViews))}</Text></HStack>}
        </HStack>
        <VStack height={240}>
          {loading ? <Skeleton height={240} /> : empty ? <EmptyState icon={<ChartLine />} title={d.noVisits} isCompact /> : <SeriesChart rows={data?.perDay ?? []} lines={[...lines]} title={d.visitsTitle} dateLabel={d.found} />}
        </VStack>
      </Panel>
      <Panel id="visits-countries" flush className="xl:col-span-5" title={d.countries} subtitle={d.countriesSub}>
        {loading ? <TableSkeleton rows={5} /> : <Table data={rows} columns={columns} idKey="country" density="compact" hasHover emptyState={<VStack padding={5}><EmptyState icon={<Globe />} title={d.noVisits} isCompact /></VStack>} />}
      </Panel>
    </div>
  );
}
