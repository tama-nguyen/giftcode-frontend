'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import type { SourceHealth as Health } from '@/shared/api/contracts/admin';
import { RefreshCw } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAdminI18n } from '../i18n';
import { TableSkeleton } from '../shared/states';
import { When } from '../shared/when';
import { useSourceLabels } from './source-labels';

const ORDER: Health[] = ['paused', 'failing', 'stale', 'idle', 'ok'];
const DOT: Record<Health, 'success' | 'warning' | 'error' | 'neutral'> = { ok: 'success', idle: 'neutral', failing: 'error', paused: 'error', stale: 'warning' };

/** Enabled sources, problems first: health, last sync and next scheduled run. */
export function SourceHealth({ className }: { className?: string }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { sources: data, label } = useSourceLabels();
  const loading = !data;
  const items = (data?.items ?? []).filter((s) => s.enabled || s.paused_reason).sort((a, b) => ORDER.indexOf(a.health) - ORDER.indexOf(b.health)).slice(0, 8);
  return (
    <Panel id="health" className={className} title={d.health} subtitle={d.healthSub} actions={<Button label={m.common.viewAll} href="/admin/sources" size="sm" variant="ghost" />}>
      {loading ? <TableSkeleton rows={6} /> : !items.length ? <div className="pb-6"><EmptyState icon={<RefreshCw />} title={d.healthEmpty} isCompact /></div> : (
        <ul className="divide-y divide-border border-t border-border">
          {items.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-5 py-2.5">
              <StatusDot variant={DOT[s.health]} label={m.health[s.health]} tooltip={m.health[s.health]} isPulsing={s.health === 'failing'} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-medium text-fg" title={label(s)}>{label(s)}</p>
                <p className="truncate text-meta text-fg-muted" title={s.paused_reason ?? s.last_run?.error_detail ?? undefined}>{s.paused_reason ?? (s.health === 'failing' ? s.last_run?.error_detail : null) ?? m.health[s.health]}</p>
              </div>
              <dl className="grid shrink-0 grid-cols-[auto_auto] gap-x-2 text-right text-meta">
                <dt className="text-fg-subtle">{d.lastSync}</dt><dd className="text-fg-muted"><When iso={s.last_run?.started_at ?? s.last_success_at} /></dd>
                <dt className="text-fg-subtle">{d.nextRun}</dt><dd className="text-fg-muted"><When iso={s.enabled ? s.next_run_at : null} empty="—" /></dd>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
