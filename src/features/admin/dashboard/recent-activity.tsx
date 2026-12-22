'use client';

import { EmptyState } from '@astryxdesign/core/EmptyState';
import type { DashboardOverview } from '@/shared/api/contracts/admin';
import { History } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminI18n } from '../i18n';
import { num } from '../labels';
import { TableSkeleton } from '../shared/states';
import { RunBadge } from '../shared/status';
import { When } from '../shared/when';
import { useSourceLabels } from './source-labels';

/** The 10 latest sync runs: source, result, codes found and when. */
export function RecentActivity({ runs, className }: { runs?: DashboardOverview['recentRuns']; className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { labelFor } = useSourceLabels();
  return (
    <Panel id="activity" className={className} title={d.activity} subtitle={d.activitySub}>
      {!runs ? <TableSkeleton rows={6} /> : !runs.length ? <div className="pb-6"><EmptyState icon={<History />} title={d.activityEmpty} isCompact /></div> : (
        <ol className="divide-y divide-border border-t border-border">
          {runs.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-5 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-medium text-fg" title={labelFor(r.source_id, r.name)}>{labelFor(r.source_id, r.name)}</p>
                <p className="truncate text-meta text-fg-muted" title={r.error_detail ?? undefined}>{r.status === 'failed' && r.error_detail ? r.error_detail : d.newCodes(Number(r.codes_new ?? 0))}{r.trigger ? ` · ${r.trigger}` : ''}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <RunBadge status={r.status} />
                <span className="text-meta text-fg-subtle"><When iso={r.started_at} /></span>
              </div>
            </li>
          ))}
        </ol>
      )}
      <span className="sr-only">{runs ? num(runs.length) : ''}</span>
    </Panel>
  );
}
