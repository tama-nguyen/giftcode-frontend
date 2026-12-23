'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { List, ListItem } from '@astryxdesign/core/List';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import type { ActivityRow, RecentRun } from '@/shared/api/admin/dashboard';
import { History } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminI18n } from '../i18n';
import { TableSkeleton } from '../shared/states';
import { RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { dashboardCopy } from './copy';
import { sourceLabel } from './source-labels';

/** The latest sync runs (source, result, codes found, when), or what admins did. */
export function RecentActivity({ runs, activity, className }: { runs?: RecentRun[]; activity?: ActivityRow[]; className?: string }) {
  const { m, locale } = useAdminI18n();
  const d = m.dashboard;
  const c = dashboardCopy(locale);
  const [tab, setTab] = useState('syncs');
  const empty = (title: string) => <VStack padding={5}><EmptyState icon={<History />} title={title} isCompact /></VStack>;
  return (
    <Panel
      id="activity"
      flush
      className={className}
      title={d.activity}
      subtitle={c.activitySub}
      actions={<SegmentedControl label={c.tabs} value={tab} onChange={setTab} size="sm"><SegmentedControlItem value="syncs" label={c.syncs} /><SegmentedControlItem value="actions" label={c.actions} /></SegmentedControl>}
    >
      {!runs || !activity ? <TableSkeleton rows={6} /> : tab === 'syncs' ? (
        !runs.length ? empty(d.activityEmpty) : (
          <List density="compact" hasDividers>
            {runs.map((r) => (
              <ListItem
                key={r.id}
                label={sourceLabel(r.source)}
                description={r.status === 'failed' && r.errorDetail ? r.errorDetail : d.newCodes(r.codesNew)}
                endContent={<VStack gap={1} hAlign="end"><RunBadge status={r.status} /><Text type="supporting" color="secondary"><When iso={r.startedAt} /></Text></VStack>}
              />
            ))}
          </List>
        )
      ) : !activity.length ? empty(c.noActions) : (
        <List density="compact" hasDividers>
          {activity.map((a) => (
            <ListItem
              key={a.id}
              label={<Text type="code">{a.action}</Text>}
              description={`${a.adminEmail ?? c.system} · ${a.entityType}${a.entityId ? ` #${a.entityId}` : ''}`}
              endContent={<Text type="supporting" color="secondary"><When iso={a.createdAt} /></Text>}
            />
          ))}
        </List>
      )}
    </Panel>
  );
}
