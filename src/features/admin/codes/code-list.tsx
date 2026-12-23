'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Pagination } from '@astryxdesign/core/Pagination';
import { VStack } from '@astryxdesign/core/Stack';
import { TableSelectionToolbar, type TableSelectionState } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { useEffect, useState, type ReactNode } from 'react';
import { CODES_PAGE_SIZE, listAdminCodes, type CodeListFilter, type CodeRow } from '@/shared/api/admin/codes';
import type { CodeStatus } from '@/shared/api/types';
import { Trash2 } from '@/ui/icons/lucide';
import { useAdminQuery } from '../hooks';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS, num } from '../labels';
import { Collection } from '../shared/collection';
import { LoadError, TableSkeleton } from '../shared/states';
import { CodeTable } from './code-table';
import { EditCodeDialog } from './edit-code-dialog';
import { useCodeActions } from './use-code-actions';

const BULK: CodeStatus[] = ['announced', 'active', 'expired', 'invalid', 'rejected'];

type Props = {
  filter: Omit<CodeListFilter, 'page' | 'pageSize'>; page: number; onPageChange: (page: number) => void;
  version?: number; review?: boolean; empty: { icon: ReactNode; title: string; description?: string }; toolbar?: ReactNode; onChanged?: () => void;
};

/**
 * A filtered page of codes in the shared Collection frame: filters (and the bulk-action bar while
 * rows are selected), the table, then the count and pager.
 */
export function CodeList({ filter, page, onPageChange, version = 0, review, empty, toolbar, onChanged }: Props) {
  const { m } = useAdminI18n();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<CodeRow | null>(null);
  const { data, error, loading, reload } = useAdminQuery(['codes', filter, page], () => listAdminCodes({ ...filter, page }));
  // another filter or page starts with nothing selected
  const view = JSON.stringify([filter, page]);
  const [seenView, setSeenView] = useState(view);
  if (seenView !== view) { setSeenView(view); setSelected(new Set()); }
  useEffect(() => { if (version) void reload(); }, [version, reload]);
  const items = data?.items ?? [];
  const done = () => { setSelected(new Set()); setEditing(null); void reload(); onChanged?.(); };
  const { approve, reject, setStatus, remove, busy } = useCodeActions(done);
  const chosen = items.filter((c) => selected.has(c.id));
  // the last row of a page was handled: step back instead of showing an empty page
  useEffect(() => {
    if (!loading && data && !data.items.length && data.total > 0 && page > 1) onPageChange(page - 1);
  }, [loading, data, page, onPageChange]);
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
          <Text type="supporting" color="secondary" hasTabularNumbers>{num((page - 1) * CODES_PAGE_SIZE + 1)}–{num(Math.min(page * CODES_PAGE_SIZE, data.total))} {m.common.of} {num(data.total)} code</Text>
          {data.total > CODES_PAGE_SIZE && <Pagination page={page} pageSize={CODES_PAGE_SIZE} totalItems={data.total} onChange={onPageChange} size="sm" />}
        </>}
      >
        {error ? <VStack padding={4}><LoadError text={error} onRetry={reload} /></VStack> : loading && !data ? <TableSkeleton /> : items.length ? (
          <CodeTable items={items} selected={selected} onSelect={setSelected} onEdit={setEditing} onStatus={(c, to) => setStatus([c], to)} onApprove={approve} onReject={reject} onDelete={(c) => remove([c])} review={review} />
        ) : <VStack paddingBlock={10}><EmptyState {...empty} /></VStack>}
      </Collection>
      {editing && <EditCodeDialog code={editing} onClose={() => setEditing(null)} onDone={done} />}
    </>
  );
}
