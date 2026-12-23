'use client';

import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useState } from 'react';
import { listRuns, retryRun, type RunTrigger, type SourceRow } from '@/shared/api/admin/sources';
import { ChevronDown, History, RotateCcw } from '@/ui/icons/lucide';
import { useAction, useAdminQuery } from '../hooks';
import { num } from '../labels';
import { LoadError } from '../shared/states';
import { RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { runErrorText } from './run-error';
import { RunFailures } from './run-failures';

const TRIGGER: Record<RunTrigger, string> = { schedule: 'Theo lịch', manual: 'Chạy tay', retry: 'Chạy lại', webhook: 'Webhook' };

/** The last 30 runs of a source, newest first. A run opens to show its extraction failures; failed runs can be retried. */
export function SourceRunsDialog({ source, onClose }: { source: SourceRow; onClose: () => void }) {
  const { data, error, reload } = useAdminQuery(['runs', source.id], () => listRuns(source.id));
  const [open, setOpen] = useState<string | null>(null);
  const { run, busy } = useAction();
  const retry = (id: string) => run(() => retryRun(id), 'Đã xếp lịch chạy lại.').then((ok) => { if (ok) void reload(); });
  const title = `Lịch sử chạy: ${source.name}`;
  return (
    <Dialog isOpen onOpenChange={(o) => { if (!o) onClose(); }} width={820} aria-label={title}>
      <DialogHeader title={title} onOpenChange={(o) => { if (!o) onClose(); }} hasDivider />
      <div className="p-5">
        {error && <LoadError text={error} onRetry={reload} />}
        {!data && !error && <div className="flex flex-col gap-2"><Skeleton height={44} /><Skeleton height={44} index={1} /></div>}
        {data && !data.items.length && <EmptyState icon={<History />} title="Nguồn này chưa chạy lần nào." isCompact />}
        {!!data?.items.length && (
          <ul className="divide-y divide-border rounded-card border border-border">
            {data.items.map((r) => {
              const expanded = open === r.id;
              return (
                <li key={r.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-small">
                    <RunBadge status={r.status} />
                    <span className="font-medium text-fg"><When iso={r.startedAt} /></span>
                    <span className="text-fg-muted">{TRIGGER[r.trigger]}</span>
                    <span className="text-fg-muted tabular-nums">{num(r.itemsFetched)} mục · {num(r.codesFound)} code · <strong className="font-semibold text-fg">{num(r.codesNew)} mới</strong></span>
                    <span className="ml-auto flex gap-1.5">
                      {r.status === 'failed' && <Button label="Chạy lại" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} isDisabled={busy} onClick={() => retry(r.id)} />}
                      <Button label="Lỗi trích xuất" size="sm" variant="ghost" aria-expanded={expanded} endContent={<ChevronDown className={expanded ? 'size-4 rotate-180' : 'size-4'} aria-hidden />} onClick={() => setOpen(expanded ? null : r.id)} />
                    </span>
                  </div>
                  {(r.errorDetail || r.errorCode) && <p className="mt-2 break-words text-small text-danger">{r.errorCode && <span className="mr-1">{runErrorText(r.errorCode)}:</span>}{r.errorDetail}</p>}
                  {expanded && <div className="mt-3"><RunFailures runId={r.id} /></div>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Dialog>
  );
}
