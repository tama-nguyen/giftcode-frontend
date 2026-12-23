'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import { List, ListItem } from '@astryxdesign/core/List';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import type { SourceRow } from '@/shared/api/admin/sources';
import type { SourceHealth as Health } from '@/shared/api/contracts/admin';
import { RefreshCw } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminI18n } from '../i18n';
import { HEALTH_DOT } from '../labels';
import { TableSkeleton } from '../shared/states';
import { When } from '../shared/when';
import { sourceLabel } from './source-labels';

const ORDER: Health[] = ['paused', 'failing', 'stale', 'idle', 'ok'];

/** Enabled sources, problems first: health, what went wrong, and when it last synced. */
export function SourceHealth({ sources, className }: { sources?: SourceRow[]; className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const items = (sources ?? []).filter((s) => s.enabled || s.pausedReason).sort((a, b) => ORDER.indexOf(a.health) - ORDER.indexOf(b.health)).slice(0, 6);
  return (
    <Panel id="health" flush className={className} title={d.health} subtitle={d.healthSub} actions={<Link href="/admin/sources">{m.common.viewAll}</Link>}>
      {!sources ? <TableSkeleton rows={6} /> : !items.length ? <VStack padding={5}><EmptyState icon={<RefreshCw />} title={d.healthEmpty} isCompact /></VStack> : (
        <List density="compact" hasDividers>
          {items.map((s) => (
            <ListItem
              key={s.id}
              href="/admin/sources"
              startContent={<StatusDot variant={HEALTH_DOT[s.health]} label={m.health[s.health]} tooltip={m.health[s.health]} isPulsing={s.health === 'failing'} />}
              label={sourceLabel(s)}
              description={s.pausedReason ?? (s.health === 'failing' ? s.lastRun?.errorDetail : null) ?? m.health[s.health]}
              endContent={<Text type="supporting" color="secondary"><When iso={s.lastRun?.startedAt ?? s.lastSuccessAt} /></Text>}
            />
          ))}
        </List>
      )}
    </Panel>
  );
}
