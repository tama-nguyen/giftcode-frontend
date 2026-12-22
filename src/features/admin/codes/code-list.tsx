'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Pagination } from '@astryxdesign/core/Pagination';
import { VStack } from '@astryxdesign/core/Stack';
import { TableSelectionToolbar, type TableSelectionState } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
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

type Props = { query: string; games: GameItem[]; version?: number; review?: boolean; empty: { icon: ReactNode; title: string; description?: string }; toolbar?: ReactNode; onChanged?: () => void };

/**
 * A filtered page of codes in the shared Collection frame: filters (and the bulk-action bar while
 * rows are selected), the table, then the count and pager. `query` is everything but limit and offset.
 */
export function CodeList({ query, games, version = 0, review, empty, toolbar, onChanged }: Props) {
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
  const selection: TableSelectionState = { selectedKeys: selected, selectedCount: chosen.length, hasSelection: chosen.length > 0, clearSelection: () => setSelected(new Set()) };

  return (
    <>
      <Collection
        label="Danh sách code"
        toolbar={
          <VStack gap={3}>
            {toolbar}
            {chosen.length > 0 && (
              <TableSelectionToolbar
                label="Thao tác hàng loạt"
                selection={selection}
                renderSelectionLabel={(n) => `${num(n)} ${m.common.selected}`}
                clearLabel={m.common.clearSelection}
                startContent={<>
                  <DropdownMenu
                    button={{ label: 'Đổi trạng thái', variant: 'ghost', size: 'sm', isDisabled: busy }}
                    items={BULK.map((s) => ({ label: CODE_STATUS[s].text, onClick: () => setStatus(chosen, s) }))}
                  />
                  <Button label={m.common.delete} size="sm" variant="ghost" icon={<Icon icon={Trash2} />} isDisabled={busy} onClick={() => remove(chosen)} />
                </>}
              />
            )}
          </VStack>
        }
        footer={data && data.total > 0 && <>
          <Text type="supporting" color="secondary" hasTabularNumbers>{num(offset + 1)}–{num(Math.min(offset + LIMIT, data.total))} {m.common.of} {num(data.total)} code</Text>
          {data.total > LIMIT && <Pagination page={offset / LIMIT + 1} pageSize={LIMIT} totalItems={data.total} onChange={(p) => { setOffset((p - 1) * LIMIT); setSelected(new Set()); }} size="sm" />}
        </>}
      >
        {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading && !data ? <TableSkeleton /> : items.length ? (
          <CodeTable items={items} names={names} selected={selected} onSelect={setSelected} onEdit={setEditing} onStatus={(c, to) => setStatus([c], to)} onDelete={(c) => remove([c])} review={review} />
        ) : <VStack paddingBlock={10}><EmptyState {...empty} /></VStack>}
      </Collection>
      {editing && <EditCodeDialog code={editing} onClose={() => setEditing(null)} onDone={done} />}
    </>
  );
}
