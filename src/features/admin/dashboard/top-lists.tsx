'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { VStack } from '@astryxdesign/core/Stack';
import { Table, pixel, type TableColumn } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';
import { getAnalytics } from '@/shared/api/admin/analytics';
import { BarChart3, SearchX } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { LoadError, TableSkeleton } from '../shared/states';
import { dashboardCopy } from './copy';

type GameRow = { slug: string; name: string; copies: number; redeems: number; share: number };
type SearchRow = { query: string; n: number };

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** Usage of the chosen range from /analytics: the most copied games and the searches that found nothing. */
export function TopLists({ days }: { days: number }) {
  const { m, locale } = useAdminI18n();
  const d = m.dashboard;
  const c = dashboardCopy(locale);
  const { data, error, loading, reload } = useAdminQuery(['analytics', days], () => getAnalytics(days));
  const copies = (data?.games ?? []).reduce((n, g) => n + g.copies, 0);
  const games: GameRow[] = (data?.games ?? []).slice(0, 8).map((g) => ({ ...g, share: percent(g.copies, copies) }));
  const zero: SearchRow[] = (data?.searchesWithoutResults ?? []).slice(0, 8);
  if (error) return <div className="xl:col-span-12"><LoadError text={error} onRetry={reload} /></div>;

  const gameColumns: TableColumn<GameRow>[] = [
    {
      key: 'name',
      header: c.game,
      renderCell: (g) => (
        <VStack gap={1}>
          <Text weight="medium">{g.name}</Text>
          <ProgressBar label={c.copyShare(g.share)} isLabelHidden value={g.share} max={100} />
        </VStack>
      ),
    },
    { key: 'copies', header: d.copies, align: 'end', width: pixel(112), renderCell: (g) => <Text weight="semibold" hasTabularNumbers>{num(g.copies)}</Text> },
    { key: 'redeems', header: d.redeemClicks, align: 'end', width: pixel(132), renderCell: (g) => <Text color="secondary" hasTabularNumbers>{num(g.redeems)}</Text> },
  ];
  const searchColumns: TableColumn<SearchRow>[] = [
    { key: 'query', header: c.query, renderCell: (s) => <Text weight="medium">{s.query}</Text> },
    { key: 'n', header: c.times, align: 'end', width: pixel(112), renderCell: (s) => <Text weight="semibold" hasTabularNumbers>{num(s.n)}</Text> },
  ];
  const empty = (icon: ReactNode) => <VStack padding={5}><EmptyState icon={icon} title={d.noData} isCompact /></VStack>;

  return (
    <>
      <Panel id="top-games" flush className="xl:col-span-7" title={d.topGames} subtitle={c.topGamesSub}>
        {loading ? <TableSkeleton rows={5} /> : <Table data={games} columns={gameColumns} idKey="slug" density="compact" hasHover emptyState={empty(<BarChart3 />)} />}
      </Panel>
      <Panel id="zero-searches" flush className="xl:col-span-5" title={d.topSearches} subtitle={c.zeroHint}>
        {loading ? <TableSkeleton rows={5} /> : <Table data={zero} columns={searchColumns} idKey="query" density="compact" hasHover emptyState={empty(<SearchX />)} />}
      </Panel>
    </>
  );
}
