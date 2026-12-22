'use client';

import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Table, proportional, pixel } from '@astryxdesign/core/Table';
import { useMemo } from 'react';
import type { CodeItem, Page } from '@/shared/api/contracts/admin';
import { Check, CircleCheck, X } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useCodeActions } from '../codes/use-code-actions';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { gameName, useGames } from '../shared/game-select';
import { TableSkeleton } from '../shared/states';
import { When } from '../shared/when';

/** The newest pending codes, publish or reject in one click (each asks for a reason). */
export function ReviewQueue({ className, onChanged }: { className?: string; onChanged: () => void }) {
  const { m } = useAdminI18n();
  const d = m.dashboard;
  const { data, loading, reload } = useAdmin<Page<CodeItem>>('/giftcodes?status=PENDING&limit=8&offset=0&sort=newest');
  const { games } = useGames();
  const names = useMemo(() => new Map(games.map((g) => [g.slug, gameName(g)])), [games]);
  const { setStatus, busy } = useCodeActions(() => { void reload(); onChanged(); });
  const items = (data?.items ?? []) as (CodeItem & Record<string, unknown>)[];
  return (
    <Panel id="review" className={className} title={d.review} subtitle={d.reviewSub} actions={<Button label={d.open} href="/admin/review" size="sm" variant="ghost" />}>
      {loading ? <TableSkeleton rows={5} /> : !items.length ? (
        <div className="pb-6"><EmptyState icon={<CircleCheck />} title={d.reviewEmpty} description={d.reviewEmptyHint} isCompact /></div>
      ) : (
        <div className="border-t border-border">
          <Table
            data={items}
            idKey="id"
            density="compact"
            dividers="rows"
            hasHover
            textOverflow="truncate"
            columns={[
              { key: 'code_raw', header: d.code, width: proportional(1.2, { minWidth: 150 }), renderCell: (c) => <span className="font-mono text-body font-bold text-fg-brand" title={c.code_raw}>{c.code_raw}</span> },
              { key: 'game_slug', header: d.game, width: proportional(1, { minWidth: 130 }), renderCell: (c) => <span title={names.get(c.game_slug) ?? c.game_slug}>{names.get(c.game_slug) ?? c.game_slug}</span> },
              { key: 'rewards', header: d.reward, width: proportional(1.4, { minWidth: 160 }), renderCell: (c) => <span className="text-fg-muted" title={c.rewards ?? ''}>{c.rewards ?? '—'}</span> },
              { key: 'discovered_at', header: d.found, width: pixel(120), renderCell: (c) => <span className="text-small text-fg-muted"><When iso={c.discovered_at} /></span> },
              {
                key: 'actions', header: <span className="sr-only">{m.common.actions}</span>, width: pixel(96), align: 'end',
                renderCell: (c) => (
                  <div className="flex justify-end gap-1.5">
                    <IconButton label={d.approve} tooltip={d.approve} size="sm" variant="primary" icon={<Check className="size-4" aria-hidden />} isDisabled={busy} onClick={() => setStatus([c], 'ANNOUNCED')} />
                    <IconButton label={d.reject} tooltip={d.reject} size="sm" variant="secondary" icon={<X className="size-4" aria-hidden />} isDisabled={busy} onClick={() => setStatus([c], 'REJECTED')} />
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
    </Panel>
  );
}
