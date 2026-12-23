'use client';

import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { listFailedRuns } from '@/shared/api/admin/sources';
import { ChevronDown } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminQuery } from '../hooks';
import { num } from '../labels';
import { LoadError, TableSkeleton } from '../shared/states';
import { When } from '../shared/when';
import { runErrorText } from '../sources/run-error';
import { RunFailures } from '../sources/run-failures';

/** The latest failed sync runs of every source; a run opens to show what could not be read. */
export function FailedRuns() {
  const { data, error, reload } = useAdminQuery(['failed-runs'], () => listFailedRuns());
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Panel id="failed-runs" flush title="Lần đồng bộ lỗi" subtitle={data ? `${num(data.total)} lần` : undefined}>
      {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : !data ? <TableSkeleton rows={3} /> : !data.items.length ? <VStack padding={5}><Text color="secondary">Không có lần đồng bộ lỗi nào.</Text></VStack> : (
        <List density="compact" hasDividers>
          {data.items.map((r) => (
            <ListItem
              key={r.id}
              align="start"
              label={<Text weight="semibold">{r.sourceName}</Text>}
              description={
                <VStack gap={1}>
                  <Text type="supporting" color="secondary"><When iso={r.startedAt} />{r.errorCode ? ` · ${runErrorText(r.errorCode)}` : ''}</Text>
                  {r.errorDetail && <Text type="supporting" color="secondary" maxLines={2}>{r.errorDetail}</Text>}
                  {open === r.id && <RunFailures runId={r.id} />}
                </VStack>
              }
              endContent={<HStack><Button label="Lỗi trích xuất" size="sm" variant="ghost" aria-expanded={open === r.id} endContent={<Icon icon={ChevronDown} />} onClick={() => setOpen(open === r.id ? null : r.id)} /></HStack>}
            />
          ))}
        </List>
      )}
    </Panel>
  );
}
