'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { pixel, proportional, Table, useTableSelection, type TableColumn } from '@astryxdesign/core/Table';
import { CODE_STATUSES, type CodeItem, type CodeStatus } from '@/shared/api/contracts/admin';
import { Check, Ellipsis, PencilLine, ScanSearch, Trash2, X } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS, dateOnly, num } from '../labels';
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
    { key: 'expires_at', header: 'Hết hạn', width: pixel(108), renderCell: (c) => c.expires_at ? <Text hasTabularNumbers>{dateOnly(c.expires_at)}</Text> : muted('Chưa rõ') },
    { key: 'discovered_at', header: 'Phát hiện', width: pixel(108), renderCell: (c) => <Text color="secondary"><When iso={c.discovered_at} /></Text> },
    { key: 'last_verified_at', header: 'Xác minh', width: pixel(108), renderCell: (c) => <Text color="secondary"><When iso={c.last_verified_at} /></Text> },
    { key: 'confidence_score', header: 'Tin cậy', width: pixel(72), align: 'end', renderCell: (c) => <Text hasTabularNumbers>{num(Math.round(Number(c.confidence_score)))}</Text> },
    { key: 'source_count', header: 'Nguồn', width: pixel(64), align: 'end', renderCell: (c) => <Text color="secondary" hasTabularNumbers>{num(c.source_count)}</Text> },
    {
      key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(review ? 264 : 80), align: 'end',
      renderCell: (c) => (
        <HStack gap={1} vAlign="center" hAlign="end">
          {review && c.status === 'PENDING' && <><Button label="Đăng" size="sm" variant="primary" icon={<Icon icon={Check} />} onClick={() => onStatus(c, 'ANNOUNCED')} /><Button label="Từ chối" size="sm" icon={<Icon icon={X} />} onClick={() => onStatus(c, 'REJECTED')} /></>}
          {review && c.status !== 'PENDING' && <><Button label="Còn hạn" size="sm" variant="primary" isDisabled={c.status === 'ACTIVE'} onClick={() => onStatus(c, 'ACTIVE')} /><Button label="Hết hạn" size="sm" isDisabled={c.status === 'EXPIRED'} onClick={() => onStatus(c, 'EXPIRED')} /></>}
          <IconButton label={`Sửa ${c.code_raw}`} size="sm" variant="ghost" icon={<Icon icon={PencilLine} />} onClick={() => onEdit(c)} />
          <DropdownMenu
            alignment="end"
            hasChevron={false}
            button={{ label: `Thao tác với ${c.code_raw}`, variant: 'ghost', size: 'sm', isIconOnly: true, icon: <Icon icon={Ellipsis} /> }}
            items={[
              ...CODE_STATUSES.filter((s) => s !== c.status && s !== 'PENDING').map((s) => ({ label: `Chuyển sang ${CODE_STATUS[s].text}`, icon: ScanSearch, onClick: () => onStatus(c, s) })),
              { type: 'divider' as const },
              { label: 'Xóa code', icon: Trash2, variant: 'destructive' as const, onClick: () => onDelete(c) },
            ]}
          />
        </HStack>
      ),
    },
  ];
  return <Table data={rows} idKey="id" columns={columns} plugins={{ selection }} density="compact" dividers="rows" hasHover textOverflow="truncate" />;
}
