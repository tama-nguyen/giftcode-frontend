'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { IconButton } from '@astryxdesign/core/IconButton';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import type { TaxonomyKind, Term } from '@/shared/api/contracts/admin';
import { PencilLine, Plus, Tags, Trash2 } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import { num } from '../labels';
import { useConfirm } from '../shared/confirm';
import { KIND_TEXT } from './term-dialog';

type Row = Term & Record<string, unknown>;

export function TermCard({ kind, terms, onEdit, onAdd, onChanged }: { kind: TaxonomyKind; terms: Term[]; onEdit: (t: Term) => void; onAdd: () => void; onChanged: () => void }) {
  const { run, busy } = useAction();
  const confirm = useConfirm();
  const text = KIND_TEXT[kind];
  async function remove(t: Term) {
    if (!(await confirm({ title: `Xóa ${text.one} "${t.names.vi ?? t.slug}"?`, body: 'Chỉ xóa được khi không game nào dùng.', confirm: 'Xóa', danger: true })).ok) return;
    if (await run(() => admin(`/taxonomy/${kind}/${t.slug}`, { method: 'DELETE' }), `Đã xóa ${text.one}.`)) onChanged();
  }
  const missing = <span className="text-fg-subtle">Chưa có</span>;
  return (
    <Panel id={`tax-${kind}`} title={text.many} subtitle={`${num(terms.length)} mục`} actions={<Button label={`Thêm ${text.one}`} size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={onAdd} />}>
      {!terms.length ? <div className="pb-6"><EmptyState icon={<Tags />} title={`Chưa có ${text.one} nào`} isCompact /></div> : (
        <div className="sticky-table border-t border-border">
          <Table
            data={terms as Row[]} idKey="slug" density="compact" dividers="rows" hasHover textOverflow="truncate"
            columns={[
              { key: 'slug', header: 'Slug', width: proportional(1, { minWidth: 120 }), renderCell: (t) => <span className="font-mono text-small">{t.slug}</span> },
              { key: 'vi', header: 'Tiếng Việt', width: proportional(1, { minWidth: 120 }), renderCell: (t) => t.names.vi ?? missing },
              { key: 'en', header: 'English', width: proportional(1, { minWidth: 120 }), renderCell: (t) => t.names.en ?? missing },
              { key: 'actions', header: <span className="sr-only">Thao tác</span>, width: pixel(88), align: 'end', renderCell: (t) => (
                <div className="flex justify-end gap-1">
                  <IconButton label={`Đổi tên ${t.slug}`} size="sm" variant="ghost" icon={<PencilLine className="size-4" aria-hidden />} onClick={() => onEdit(t)} />
                  <IconButton label={`Xóa ${t.slug}`} size="sm" variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} isDisabled={busy} onClick={() => remove(t)} />
                </div>
              ) },
            ]}
          />
        </div>
      )}
    </Panel>
  );
}
