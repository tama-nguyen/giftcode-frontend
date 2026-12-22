'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Pagination } from '@astryxdesign/core/Pagination';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CodeItem, CodeStatus, GameItem, Page } from '@/shared/api/contracts/admin';
import { Trash2 } from '@/ui/icons/lucide';
import { useAdmin } from '../hooks';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS, num } from '../labels';
import { Collection } from '../shared/collection';
import { gameName } from '../shared/game-select';
import { LoadError, TableSkeleton } from '../shared/states';
import { CodeTable } from './code-table';
import { EditCodeDialog } from './edit-code-dialog';
import { useCodeActions } from './use-code-actions';

const LIMIT = 25;
const BULK: CodeStatus[] = ['ANNOUNCED', 'ACTIVE', 'EXPIRED', 'INVALID', 'REJECTED'];

/** A filtered page of codes with selection, bulk actions, edit and paging. `query` is everything but limit and offset. */
export function CodeList({ query, games, version = 0, review, empty, toolbar, onChanged }: { query: string; games: GameItem[]; version?: number; review?: boolean; empty: { icon: ReactNode; title: string; description?: string }; toolbar?: ReactNode; onChanged?: () => void }) {
  const { m } = useAdminI18n();
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<CodeItem | null>(null);
  const { data, error, loading, reload } = useAdmin<Page<CodeItem>>(`/giftcodes?limit=${LIMIT}&offset=${offset}${query ? `&${query}` : ''}`);
  const names = useMemo(() => new Map(games.map((g) => [g.slug, gameName(g)])), [games]);
  // a new filter starts again at the first page with nothing selected
  const [seenQuery, setSeenQuery] = useState(query);
  if (seenQuery !== query) { setSeenQuery(query); setOffset(0); setSelected(new Set()); }
  useEffect(() => { if (version) void reload(); }, [version, reload]);
  const items = data?.items ?? [];
  const done = () => { setSelected(new Set()); setEditing(null); void reload(); onChanged?.(); };
  const { setStatus, remove, busy } = useCodeActions(done);
  const chosen = items.filter((c) => selected.has(c.id));
  // the last row of a page was handled: step back instead of showing an empty page
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to a fetched page, not to props
    if (data && !data.items.length && data.total > 0 && offset > 0) setOffset(Math.max(0, offset - LIMIT));
  }, [data, offset]);

  return (
    <>
      <Collection
        label="Danh sách code"
        toolbar={toolbar}
        footer={data && data.total > 0 && (
          <>
            <span className="tabular-nums">{num(offset + 1)}–{num(Math.min(offset + LIMIT, data.total))} {m.common.of} {num(data.total)}</span>
            <Pagination page={offset / LIMIT + 1} pageSize={LIMIT} totalItems={data.total} onChange={(p) => { setOffset((p - 1) * LIMIT); setSelected(new Set()); }} size="sm" />
          </>
        )}
      >
        {chosen.length > 0 && (
          <div role="region" aria-label="Thao tác hàng loạt" className="flex flex-wrap items-center gap-2 border-b border-border bg-brand-subtle px-4 py-2.5">
            <strong className="mr-2 text-body font-semibold text-fg-brand tabular-nums">{m.common.selected}: {chosen.length}</strong>
            {BULK.map((s) => <Button key={s} label={CODE_STATUS[s].text} size="sm" isDisabled={busy} onClick={() => setStatus(chosen, s)} />)}
            <Button label={m.common.delete} size="sm" variant="destructive" icon={<Trash2 className="size-4" aria-hidden />} isDisabled={busy} onClick={() => remove(chosen)} />
            <Button label={m.common.clearSelection} size="sm" variant="ghost" onClick={() => setSelected(new Set())} />
          </div>
        )}
        {error ? <div className="p-4"><LoadError text={error} onRetry={reload} /></div> : loading && !data ? <TableSkeleton /> : items.length ? (
          <CodeTable items={items} names={names} selected={selected} onSelect={setSelected} onEdit={setEditing} onStatus={(c, to) => setStatus([c], to)} onDelete={(c) => remove([c])} review={review} />
        ) : <div className="py-10"><EmptyState {...empty} /></div>}
      </Collection>
      {editing && <EditCodeDialog code={editing} onClose={() => setEditing(null)} onDone={done} />}
    </>
  );
}
