'use client';

import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useState } from 'react';
import type { SourceItem } from '@/shared/api/contracts/admin';
import { ChevronDown, History, RotateCcw } from '@/ui/icons/lucide';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { num } from '../labels';
import { LoadError } from '../shared/states';
import { RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { RunFailures } from './run-failures';

type Run = { id: string; status: string; trigger: string; started_at: string; finished_at: string | null; items_fetched: number; codes_found: number; codes_new: number; codes_updated: number; error_code: string | null; error_detail: string | null };
const TRIGGER: Record<string, string> = { schedule: 'Theo lịch', manual: 'Chạy tay', retry: 'Chạy lại', webhook: 'Webhook' };

/** The last 30 runs of a source, newest first. A run opens to show its extraction failures; failed runs can be retried. */
export function SourceRunsDialog({ source, onClose }: { source: SourceItem; onClose: () => void }) {
  const { data, error, reload } = useAdmin<Run[]>(`/sources/${source.id}/runs?limit=30&offset=0`);
  const [open, setOpen] = useState<string | null>(null);
  const { run, busy } = useAction();
  const retry = (id: string) => run(() => admin(`/sync-runs/${id}/retry`, { method: 'POST' }), 'Đã xếp lịch chạy lại.').then((ok) => { if (ok) void reload(); });
  const title = `Lịch sử chạy: ${source.name}`;
  return (
    <Dialog isOpen onOpenChange={(o) => { if (!o) onClose(); }} width={820} aria-label={title}>
      <DialogHeader title={title} onOpenChange={(o) => { if (!o) onClose(); }} hasDivider />
      <div className="p-5">
        {error && <LoadError text={error} onRetry={reload} />}
        {!data && !error && <div className="flex flex-col gap-2"><Skeleton height={44} /><Skeleton height={44} index={1} /></div>}
        {data && !data.length && <EmptyState icon={<History />} title="Nguồn này chưa chạy lần nào." isCompact />}
        {!!data?.length && (
          <ul className="divide-y divide-border rounded-card border border-border">
            {data.map((r) => {
              const expanded = open === r.id;
              return (
                <li key={r.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-small">
                    <RunBadge status={r.status} />
                    <span className="font-medium text-fg"><When iso={r.started_at} /></span>
                    <span className="text-fg-muted">{TRIGGER[r.trigger] ?? r.trigger}</span>
                    <span className="text-fg-muted tabular-nums">{num(r.items_fetched)} mục · {num(r.codes_found)} code · <strong className="font-semibold text-fg">{num(r.codes_new)} mới</strong></span>
                    <span className="ml-auto flex gap-1.5">
                      {r.status === 'failed' && <Button label="Chạy lại" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} isDisabled={busy} onClick={() => retry(r.id)} />}
                      <Button label="Lỗi trích xuất" size="sm" variant="ghost" aria-expanded={expanded} endContent={<ChevronDown className={expanded ? 'size-4 rotate-180' : 'size-4'} aria-hidden />} onClick={() => setOpen(expanded ? null : r.id)} />
                    </span>
                  </div>
                  {r.error_detail && <p className="mt-2 break-words text-small text-danger">{r.error_code && <code className="mr-1">{r.error_code}</code>}{r.error_detail}</p>}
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
