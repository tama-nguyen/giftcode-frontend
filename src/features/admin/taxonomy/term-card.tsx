'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { VStack } from '@astryxdesign/core/Stack';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import type { TaxonomyKind, Term } from '@/shared/api/contracts/admin';
import { PencilLine, Plus, Tags, Trash2 } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import { num } from '../labels';
import { useConfirm } from '../shared/confirm';
import { SettingsSection } from '../shared/page-section';
import { RowActions } from '../shared/row-actions';
import { KIND_TEXT } from './term-dialog';

type Row = Term & Record<string, unknown>;
const HINT: Record<TaxonomyKind, string> = { platforms: 'Nơi chơi được game: Android, iOS, PC, console, Roblox.', categories: 'Thể loại dùng để lọc và gợi ý game liên quan.' };

export function TermCard({ kind, terms, onEdit, onAdd, onChanged }: { kind: TaxonomyKind; terms: Term[]; onEdit: (t: Term) => void; onAdd: () => void; onChanged: () => void }) {
  const { run, busy } = useAction();
  const confirm = useConfirm();
  const text = KIND_TEXT[kind];
  async function remove(t: Term) {
    if (!(await confirm({ title: `Xóa ${text.one} "${t.names.vi ?? t.slug}"?`, body: 'Chỉ xóa được khi không game nào dùng.', confirm: 'Xóa', danger: true })).ok) return;
    if (await run(() => admin(`/taxonomy/${kind}/${t.slug}`, { method: 'DELETE' }), `Đã xóa ${text.one}.`)) onChanged();
  }
  const missing = <Text color="secondary">Chưa có</Text>;
  return (
    <SettingsSection id={`tax-${kind}`} title={text.many} description={`${HINT[kind]} ${num(terms.length)} mục.`} actions={<Button label={`Thêm ${text.one}`} size="sm" icon={<Icon icon={Plus} />} onClick={onAdd} />}>
      <Panel flush>
        {!terms.length ? <VStack padding={5}><EmptyState icon={<Tags />} title={`Chưa có ${text.one} nào`} isCompact /></VStack> : (
          <Table
            data={terms as Row[]} idKey="slug" density="compact" dividers="rows" hasHover textOverflow="truncate"
            columns={[
              { key: 'slug', header: 'Slug', width: proportional(1, { minWidth: 120 }), renderCell: (t) => <Text type="code">{t.slug}</Text> },
              { key: 'vi', header: 'Tiếng Việt', width: proportional(1, { minWidth: 120 }), renderCell: (t) => t.names.vi ? <Text>{t.names.vi}</Text> : missing },
              { key: 'en', header: 'English', width: proportional(1, { minWidth: 120 }), renderCell: (t) => t.names.en ? <Text>{t.names.en}</Text> : missing },
              {
                key: 'actions', header: <VisuallyHidden>Thao tác</VisuallyHidden>, width: pixel(80), align: 'end', renderCell: (t) => (
                  <RowActions label={t.slug} isDisabled={busy} menu={[{ label: `Xóa ${text.one}`, icon: Trash2, variant: 'destructive' as const, onClick: () => remove(t) }]}>
                    <IconButton label={`Đổi tên ${t.slug}`} tooltip="Đổi tên" size="sm" variant="ghost" icon={<Icon icon={PencilLine} />} onClick={() => onEdit(t)} />
                  </RowActions>
                ),
              },
            ]}
          />
        )}
      </Panel>
    </SettingsSection>
  );
}
