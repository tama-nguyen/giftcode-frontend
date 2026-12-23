'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { listRunFailures } from '@/shared/api/admin/sources';
import { useAdminQuery } from '../hooks';
import { dateTime } from '../labels';
import { LoadError } from '../shared/states';

/** What the extractor could not read during one run: stage, message and a short sample of the input. */
export function RunFailures({ runId }: { runId: string }) {
  const { data, error, loading, reload } = useAdminQuery(['run-failures', runId], () => listRunFailures(runId));
  if (error) return <LoadError text={error} onRetry={reload} />;
  if (loading) return <p className="text-body text-fg-muted">Đang tải…</p>;
  if (!data?.items.length) return <p className="text-body text-fg-muted">Lần chạy này không có lỗi trích xuất.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {data.items.map((f) => (
        <li key={f.id} className="rounded-control border border-border bg-surface-sunken p-3 text-small">
          <p className="flex items-center gap-2 font-medium"><Badge variant="error" label={f.stage} />{f.message}</p>
          {f.sample && <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all text-meta text-fg-muted">{f.sample}</pre>}
          {f.createdAt && <p className="mt-1 text-meta text-fg-subtle">{dateTime(f.createdAt)}</p>}
        </li>
      ))}
    </ul>
  );
}
