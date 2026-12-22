'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { List, ListItem } from '@astryxdesign/core/List';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { DashboardOverview } from '@/shared/api/contracts/admin';
import { History } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminI18n } from '../i18n';
import { TableSkeleton } from '../shared/states';
import { RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { useSourceLabels } from './source-labels';

/** The latest sync runs: source, result, codes found and when. */
export function RecentActivity({ runs, className }: { runs?: DashboardOverview['recentRuns']; className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { labelFor } = useSourceLabels();
  return (
    <Panel id="activity" flush className={className} title={d.activity} subtitle={d.activitySub}>
      {!runs ? <TableSkeleton rows={6} /> : !runs.length ? <VStack padding={5}><EmptyState icon={<History />} title={d.activityEmpty} isCompact /></VStack> : (
        <List density="compact" hasDividers>
          {runs.map((r) => (
            <ListItem
              key={r.id}
              label={labelFor(r.source_id, r.name)}
              description={r.status === 'failed' && r.error_detail ? r.error_detail : d.newCodes(Number(r.codes_new ?? 0))}
              endContent={<VStack gap={1} hAlign="end"><RunBadge status={r.status} /><Text type="supporting" color="secondary"><When iso={r.started_at} /></Text></VStack>}
            />
          ))}
        </List>
      )}
    </Panel>
  );
}
