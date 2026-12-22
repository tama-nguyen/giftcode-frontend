'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { List, ListItem } from '@astryxdesign/core/List';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';
import type { Analytics } from '@/shared/api/contracts/admin';
import { BarChart3, SearchX } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { TableSkeleton } from '../shared/states';

type Row = { label: string; value: number; extra?: string };

/** A ranked list with a bar per row, scaled to the first row. */
function Ranked({ rows, empty, icon, unit }: { rows: Row[]; empty: string; icon: ReactNode; unit: string }) {
  if (!rows.length) return <VStack padding={5}><EmptyState icon={icon} title={empty} isCompact /></VStack>;
  const max = Math.max(1, rows[0]!.value);
  return (
    <List density="compact" hasDividers listStyle="decimal">
      {rows.map((r) => (
        <ListItem
          key={r.label}
          label={r.label}
          description={<VStack gap={1} paddingBlockStart={1}><ProgressBar label={`${r.label}: ${num(r.value)} ${unit}`} isLabelHidden value={r.value} max={max} />{r.extra && <Text type="supporting" color="secondary">{r.extra}</Text>}</VStack>}
          endContent={<Text weight="semibold" hasTabularNumbers>{num(r.value)}</Text>}
        />
      ))}
    </List>
  );
}

/** Usage from /analytics (last 30 days): most copied games and searches that found nothing. */
export function TopLists() {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { data, loading } = useAdmin<Analytics>('/analytics?days=30');
  const games = (data?.games ?? []).slice(0, 6).map((g) => ({ label: g.slug, value: Number(g.copies), extra: `${num(g.redeems)} redeem` }));
  const zero = (data?.searchesWithoutResults ?? []).slice(0, 6).map((s) => ({ label: s.query, value: Number(s.n) }));
  return (
    <>
      <Panel id="top-games" flush className="xl:col-span-6" title={d.topGames} subtitle={d.days(30)}>{loading ? <TableSkeleton rows={5} /> : <Ranked rows={games} unit={d.copiesLabel} empty={d.noData} icon={<BarChart3 />} />}</Panel>
      <Panel id="zero-searches" flush className="xl:col-span-6" title={d.topSearches} subtitle={d.days(30)}>{loading ? <TableSkeleton rows={5} /> : <Ranked rows={zero} unit={d.searches} empty={d.noData} icon={<SearchX />} />}</Panel>
    </>
  );
}
