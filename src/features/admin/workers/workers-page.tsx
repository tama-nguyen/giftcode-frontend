'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { useEffect } from 'react';
import type { WorkerOverview } from '@/shared/api/contracts/admin';
import { RefreshCw, RotateCcw } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { ago, num } from '../labels';
import { PageSection, PageSections } from '../shared/page-section';
import { LoadError } from '../shared/states';
import { When } from '../shared/when';
import { useMe } from '../shell/admin-shell';
import { FailedJobs } from './failed-jobs';
import { QueueTable } from './queue-table';
import { WorkerStats } from './worker-stats';

/** Background work, as the Astryx monitoring template: tiles, a warning when the web is not updated, the queues, then failed and running jobs. */
export function WorkersPage() {
  const { owner } = useMe();
  const { data, error, reload } = useAdmin<WorkerOverview>('/workers');
  const { run, busy } = useAction();
  // the page is a monitor: refresh every 15 seconds while it is open
  useEffect(() => { const t = setInterval(() => void reload(), 15_000); return () => clearInterval(t); }, [reload]);
  const act = (fn: () => Promise<unknown>, done: string) => run(fn, done).then((ok) => { if (ok) void reload(); });
  const alive = data?.worker.alive;
  return (
    <>
      <PageHeader
        title="Tác vụ nền"
        description="Tiến trình chạy đồng bộ, hết hạn code và gửi cập nhật cho web. Trang tự làm mới mỗi 15 giây."
        meta={data && <HStack gap={2} vAlign="center"><StatusDot variant={alive ? 'success' : 'error'} label={alive ? 'Đang chạy' : 'Không chạy'} isPulsing={!alive} /><Text type="supporting">{alive ? `Tiến trình nền đang chạy · thấy lần cuối ${ago(data.worker.lastSeenAt)}` : 'Tiến trình nền không chạy'}</Text></HStack>}
        actions={<Button label="Tải lại" icon={<Icon icon={RefreshCw} />} onClick={() => reload()} />}
      />
      {error && <LoadError text={error} onRetry={reload} />}
      {!data && !error && <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} index={i} height={128} />)}</div>}
      {data && (
        <PageSections>
          <VStack gap={4}>
            <WorkerStats d={data} />
            {data.outbox.lastError && (
              <Banner status="warning" title="Gửi cập nhật cho web đang lỗi" description={data.outbox.lastError} endContent={owner && data.outbox.retrying > 0 ? <Button label="Gửi lại ngay" size="sm" icon={<Icon icon={RotateCcw} />} isDisabled={busy} onClick={() => act(() => admin('/workers/outbox/retry', { method: 'POST' }), 'Đã cho gửi lại ngay.')} /> : undefined} />
            )}
          </VStack>
          <PageSection id="queues" title="Hàng tác vụ" description={data.schemaReady ? 'Số tác vụ theo trạng thái và lần chạy gần nhất.' : 'Tiến trình nền chưa chạy lần nào nên chưa có hàng tác vụ.'}>
            {data.schemaReady && <Panel flush><QueueTable queues={data.queues} owner={owner} busy={busy} onRun={(name) => act(() => admin(`/workers/jobs/${name}/run`, { method: 'POST' }), `Đã xếp lịch chạy ${name}.`)} /></Panel>}
          </PageSection>
          <PageSection id="jobs" title="Tác vụ" description="Tác vụ lỗi gần đây và tác vụ đang chạy.">
            <div className="grid items-stretch gap-4 xl:grid-cols-2">
              <Panel id="failed-jobs" flush title="Lỗi gần đây" subtitle={`${num(data.recentFailed.length)} tác vụ`}>
                <FailedJobs jobs={data.recentFailed} owner={owner} busy={busy} onRetry={(name, id) => act(() => admin(`/workers/jobs/${name}/${id}/retry`, { method: 'POST' }), 'Đã cho chạy lại.')} />
              </Panel>
              <Panel id="active-jobs" flush title="Đang chạy" subtitle={`${num(data.active.length)} tác vụ`}>
                {data.active.length ? (
                  <List density="compact" hasDividers>
                    {data.active.map((j) => <ListItem key={j.id} label={<Text type="code" weight="semibold">{j.name}</Text>} endContent={<Text type="supporting" color="secondary"><When iso={j.startedAt} /></Text>} />)}
                  </List>
                ) : <VStack padding={5}><Text color="secondary">Không có tác vụ nào đang chạy.</Text></VStack>}
              </Panel>
            </div>
          </PageSection>
        </PageSections>
      )}
    </>
  );
}
