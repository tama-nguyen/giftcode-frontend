import { Button } from '@astryxdesign/core/Button';
import type { WorkerOverview } from '@/shared/api/contracts/admin';
import { RotateCcw } from '@/ui/icons/lucide';
import { When } from '../shared/when';

/** Last failed jobs with the error message; the owner can put one back in the queue. */
export function FailedJobs({ jobs, owner, busy, onRetry }: { jobs: WorkerOverview['recentFailed']; owner: boolean; busy: boolean; onRetry: (name: string, id: string) => void }) {
  if (!jobs.length) return <p className="px-5 pb-5 text-body text-fg-muted">Không có tác vụ lỗi gần đây.</p>;
  return (
    <ul className="divide-y divide-border border-t border-border">
      {jobs.map((j) => (
        <li key={j.id} className="flex flex-wrap items-start gap-3 px-5 py-3">
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-small"><span className="font-mono font-semibold">{j.name}</span><span className="ml-2 text-fg-muted"><When iso={j.failedAt} /> · thử {j.retryCount} lần</span></p>
            {j.message && <p className="mt-1 break-words text-small text-danger">{j.message}</p>}
          </div>
          {owner && <Button label="Chạy lại" size="sm" icon={<RotateCcw className="size-4" aria-hidden />} isDisabled={busy} onClick={() => onRetry(j.name, j.id)} />}
        </li>
      ))}
    </ul>
  );
}
