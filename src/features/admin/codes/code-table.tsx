'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Badge } from '@astryxdesign/core/Badge';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { pixel, proportional, Table, useTableSelection, type TableColumn } from '@astryxdesign/core/Table';
import { CODE_STATUSES, type CodeItem, type CodeStatus } from '@/shared/api/contracts/admin';
import { Check, PencilLine, ScanSearch, Trash2, X } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS, dateShort, num } from '../labels';
import { RowActions } from '../shared/row-actions';
import { CodeStatusBadge } from '../shared/status';
import { When } from '../shared/when';

type Row = CodeItem & Record<string, unknown>;
export type CodeTableProps = {
  items: CodeItem[]; names: Map<string, string>; selected: Set<string>; onSelect: (ids: Set<string>) => void;
  onEdit: (c: CodeItem) => void; onStatus: (c: CodeItem, to: CodeStatus) => void; onDelete: (c: CodeItem) => void; /** Shows approve and reject as buttons instead of hiding them in the menu. */ review?: boolean;
};

/** Codes as a dense Astryx Table: selection, code text, status badges, relative times, row menu. Type only via Text. */
export function CodeTable({ items, names, selected, onSelect, onEdit, onStatus, onDelete, review }: CodeTableProps) {
  const { m } = useAdminI18n();
  const rows = items as Row[];
  const selection = useTableSelection<Row>({
    getIsItemSelected: (c) => selected.has(c.id),
    onSelectItem: ({ item, isSelected }) => { const next = new Set(selected); if (isSelected) next.add(item.id); else next.delete(item.id); onSelect(next); },
    getIsAllSelected: () => rows.length > 0 && rows.every((c) => selected.has(c.id)),
    getIsIndeterminate: () => rows.some((c) => selected.has(c.id)) && !rows.every((c) => selected.has(c.id)),
    onSelectAll: ({ isAllSelected }) => onSelect(isAllSelected ? new Set(rows.map((c) => c.id)) : new Set()),
    // Astryx adds "Chọn" itself
    getRowLabel: (c) => c.code_raw,
    hasRowHighlight: true,
  });
  // one body size for every value; secondary colour for empty and less important values
  const muted = (text: string) => <Text color="secondary" maxLines={1}>{text}</Text>;
  const columns: TableColumn<Row>[] = [
    {
      key: 'code_raw', header: 'Code', width: proportional(1.2, { minWidth: 170 }),
      renderCell: (c) => (
        <VStack gap={0.5}>
          <Text type="code" weight="semibold" maxLines={1}>{c.code_raw}</Text>
          <Text type="supporting" color="secondary" maxLines={1}>{`${names.get(c.game_slug) ?? c.game_slug}${c.region_scope !== 'global' ? ` · ${c.region_scope}` : ''}`}</Text>
        </VStack>
      ),
    },
    { key: 'rewards', header: 'Phần thưởng', width: proportional(1.4, { minWidth: 150 }), renderCell: (c) => c.rewards ? <Text maxLines={1}>{c.rewards}</Text> : muted('Chưa ghi') },
    { key: 'status', header: m.common.status, width: pixel(150), renderCell: (c) => <HStack wrap="wrap" gap={1} vAlign="center"><CodeStatusBadge status={c.status} />{c.needs_review && <Badge variant="warning" label="Cần xem lại" />}</HStack> },
    { key: 'expires_at', header: 'Hết hạn', width: pixel(112), renderCell: (c) => c.expires_at ? <Text hasTabularNumbers>{dateShort(c.expires_at)}</Text> : muted('Chưa rõ') },
    { key: 'last_verified_at', header: 'Xác minh', width: pixel(120), renderCell: (c) => <VStack gap={0.5}><Text color="secondary"><When iso={c.last_verified_at} /></Text><Text type="supporting" color="secondary">thấy <When iso={c.discovered_at} /></Text></VStack> },
    { key: 'confidence_score', header: 'Tin cậy', width: pixel(88), align: 'end', renderCell: (c) => <VStack gap={0.5} hAlign="end"><Text hasTabularNumbers>{num(Math.round(Number(c.confidence_score)))}</Text><Text type="supporting" color="secondary" hasTabularNumbers>{num(c.source_count)} nguồn</Text></VStack> },
    {
      key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(review ? 136 : 80), align: 'end',
      renderCell: (c) => (
        <RowActions
          label={c.code_raw}
          menu={[
            ...CODE_STATUSES.filter((s) => s !== c.status && s !== 'PENDING').map((s) => ({ label: `Chuyển sang ${CODE_STATUS[s].text}`, icon: ScanSearch, onClick: () => onStatus(c, s) })),
            { type: 'divider' as const },
            { label: 'Xóa code', icon: Trash2, variant: 'destructive' as const, onClick: () => onDelete(c) },
          ]}
        >
          {review && c.status === 'PENDING' && <>
            <IconButton label={`Đăng ${c.code_raw}`} tooltip="Đăng" size="sm" variant="primary" icon={<Icon icon={Check} />} onClick={() => onStatus(c, 'ANNOUNCED')} />
            <IconButton label={`Từ chối ${c.code_raw}`} tooltip="Từ chối" size="sm" variant="secondary" icon={<Icon icon={X} />} onClick={() => onStatus(c, 'REJECTED')} />
          </>}
          {review && c.status !== 'PENDING' && <>
            <IconButton label={`Đánh dấu ${c.code_raw} còn hạn`} tooltip="Còn hạn" size="sm" variant="primary" icon={<Icon icon={Check} />} isDisabled={c.status === 'ACTIVE'} onClick={() => onStatus(c, 'ACTIVE')} />
            <IconButton label={`Đánh dấu ${c.code_raw} hết hạn`} tooltip="Hết hạn" size="sm" variant="secondary" icon={<Icon icon={X} />} isDisabled={c.status === 'EXPIRED'} onClick={() => onStatus(c, 'EXPIRED')} />
          </>}
          <IconButton label={`Sửa ${c.code_raw}`} tooltip="Sửa" size="sm" variant="ghost" icon={<Icon icon={PencilLine} />} onClick={() => onEdit(c)} />
        </RowActions>
      ),
    },
  ];
  return <Table data={rows} idKey="id" columns={columns} plugins={{ selection }} density="compact" dividers="rows" hasHover textOverflow="truncate" />;
}
