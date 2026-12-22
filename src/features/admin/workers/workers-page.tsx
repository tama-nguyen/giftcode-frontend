'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useEffect } from 'react';
import type { WorkerOverview } from '@/shared/api/contracts/admin';
import { RefreshCw, RotateCcw } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { num } from '../labels';
import { LoadError } from '../shared/states';
import { useMe } from '../shell/admin-shell';
import { FailedJobs } from './failed-jobs';
import { QueueTable } from './queue-table';
import { WorkerStats } from './worker-stats';

export function WorkersPage() {
  const { owner } = useMe();
  const { data, error, reload } = useAdmin<WorkerOverview>('/workers');
  const { run, busy } = useAction();
  // the page is a monitor: refresh every 15 seconds while it is open
  useEffect(() => { const t = setInterval(() => void reload(), 15_000); return () => clearInterval(t); }, [reload]);
  const act = (fn: () => Promise<unknown>, done: string) => run(fn, done).then((ok) => { if (ok) void reload(); });
  return (
    <>
      <PageHeader title="Tác vụ nền" description="Tiến trình chạy đồng bộ, hết hạn code và gửi cập nhật cho web. Trang tự làm mới mỗi 15 giây." actions={<Button label="Tải lại" icon={<RefreshCw className="size-4" aria-hidden />} onClick={() => reload()} />} />
      {error && <LoadError text={error} onRetry={reload} />}
      {!data && !error && <div className="grid gap-4 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} index={i} height={124} />)}</div>}
      {data && (
        <div className="flex flex-col gap-4">
          <WorkerStats d={data} />
          {data.outbox.lastError && (
            <div role="alert"><Banner status="warning" title="Gửi cập nhật cho web đang lỗi" description={data.outbox.lastError} endContent={owner && data.outbox.retrying > 0 ? <Button label="Gửi lại ngay" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} isDisabled={busy} onClick={() => act(() => admin('/workers/outbox/retry', { method: 'POST' }), 'Đã cho gửi lại ngay.')} /> : undefined} /></div>
          )}
          <Panel id="queues" title="Hàng tác vụ" subtitle={data.schemaReady ? 'Số tác vụ theo trạng thái và lần chạy gần nhất.' : 'Tiến trình nền chưa chạy lần nào nên chưa có hàng tác vụ.'}>
            {data.schemaReady && <div className="sticky-table border-t border-border"><QueueTable queues={data.queues} owner={owner} busy={busy} onRun={(name) => act(() => admin(`/workers/jobs/${name}/run`, { method: 'POST' }), `Đã xếp lịch chạy ${name}.`)} /></div>}
          </Panel>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <Panel id="failed-jobs" title="Tác vụ lỗi gần đây"><FailedJobs jobs={data.recentFailed} owner={owner} busy={busy} onRetry={(name, id) => act(() => admin(`/workers/jobs/${name}/${id}/retry`, { method: 'POST' }), 'Đã cho chạy lại.')} /></Panel>
            <Panel id="active-jobs" title="Đang chạy" subtitle={`${num(data.active.length)} tác vụ`}>
              {data.active.length ? <ul className="divide-y divide-border border-t border-border">{data.active.map((j) => <li key={j.id} className="px-5 py-2.5 font-mono text-small">{j.name}</li>)}</ul> : <p className="px-5 pb-5 text-body text-fg-muted">Không có tác vụ nào đang chạy.</p>}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
