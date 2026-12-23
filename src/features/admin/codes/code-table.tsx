'use client';

import { Icon } from '@astryxdesign/core/Icon';
import { Badge } from '@astryxdesign/core/Badge';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { pixel, proportional, Table, useTableSelection, type TableColumn } from '@astryxdesign/core/Table';
import type { CodeRow } from '@/shared/api/admin/codes';
import { CODE_STATUSES, type CodeStatus } from '@/shared/api/types';
import { Check, PencilLine, ScanSearch, Trash2, X } from '@/ui/icons/lucide';
import { useAdminI18n } from '../i18n';
import { CODE_STATUS, dateShort, num } from '../labels';
import { useMe } from '../shell/admin-shell';
import { RowActions } from '../shared/row-actions';
import { CodeStatusBadge } from '../shared/status';
import { When } from '../shared/when';
import { rewardsText } from './rewards';

type Row = CodeRow & Record<string, unknown>;
export type CodeTableProps = {
  items: CodeRow[]; selected: Set<string>; onSelect: (ids: Set<string>) => void; onEdit: (c: CodeRow) => void;
  onStatus: (c: CodeRow, to: CodeStatus) => void; onApprove: (c: CodeRow, verified: boolean) => void; onReject: (c: CodeRow) => void;
  onDelete: (c: CodeRow) => void; /** Shows approve and reject as buttons instead of hiding them in the menu. */ review?: boolean;
};

/** Codes as a dense Astryx Table: selection, code text, status badges, relative times, row menu. Type only via Text. */
export function CodeTable({ items, selected, onSelect, onEdit, onStatus, onApprove, onReject, onDelete, review }: CodeTableProps) {
  const { m } = useAdminI18n();
  const { owner } = useMe();
  // publishing a waiting code straight to "verified" is an override only the owner may do
  const canVerify = (c: CodeRow) => c.status === 'announced' || c.status === 'unknown' || (c.status === 'pending' && owner);
  const rows = items as Row[];
  const selection = useTableSelection<Row>({
    getIsItemSelected: (c) => selected.has(c.id),
    onSelectItem: ({ item, isSelected }) => { const next = new Set(selected); if (isSelected) next.add(item.id); else next.delete(item.id); onSelect(next); },
    getIsAllSelected: () => rows.length > 0 && rows.every((c) => selected.has(c.id)),
    getIsIndeterminate: () => rows.some((c) => selected.has(c.id)) && !rows.every((c) => selected.has(c.id)),
    onSelectAll: ({ isAllSelected }) => onSelect(isAllSelected ? new Set(rows.map((c) => c.id)) : new Set()),
    // Astryx adds "Chọn" itself
    getRowLabel: (c) => c.code,
    hasRowHighlight: true,
  });
  // one body size for every value; secondary colour for empty and less important values
  const muted = (text: string) => <Text color="secondary" maxLines={1}>{text}</Text>;
  const columns: TableColumn<Row>[] = [
    {
      key: 'code', header: 'Code', width: proportional(1.2, { minWidth: 170 }),
      renderCell: (c) => (
        <VStack gap={0.5}>
          <Text type="code" weight="semibold" maxLines={1}>{c.code}</Text>
          <Text type="supporting" color="secondary" maxLines={1}>{`${c.gameName}${c.regionScope !== 'global' ? ` · ${c.regionScope}` : ''}`}</Text>
        </VStack>
      ),
    },
    { key: 'rewards', header: 'Phần thưởng', width: proportional(1.4, { minWidth: 150 }), renderCell: (c) => c.rewards.length ? <Text maxLines={1}>{rewardsText(c.rewards)}</Text> : muted('Chưa ghi') },
    { key: 'status', header: m.common.status, width: pixel(150), renderCell: (c) => <HStack wrap="wrap" gap={1} vAlign="center"><CodeStatusBadge status={c.status} />{c.needsReview && <Badge variant="warning" label="Cần xem lại" />}</HStack> },
    { key: 'expiresAt', header: 'Hết hạn', width: pixel(112), renderCell: (c) => c.expiresAt ? <Text hasTabularNumbers>{dateShort(c.expiresAt)}</Text> : muted('Chưa rõ') },
    { key: 'lastVerifiedAt', header: 'Xác minh', width: pixel(120), renderCell: (c) => <VStack gap={0.5}><Text color="secondary"><When iso={c.lastVerifiedAt} /></Text><Text type="supporting" color="secondary">thấy <When iso={c.discoveredAt} /></Text></VStack> },
    { key: 'confidenceScore', header: 'Tin cậy', width: pixel(88), align: 'end', renderCell: (c) => <VStack gap={0.5} hAlign="end"><Text hasTabularNumbers>{num(Math.round(c.confidenceScore))}</Text><Text type="supporting" color="secondary" hasTabularNumbers>{num(c.sourceCount)} nguồn</Text></VStack> },
    {
      key: 'actions', header: <VisuallyHidden>{m.common.actions}</VisuallyHidden>, width: pixel(review ? 136 : 80), align: 'end',
      renderCell: (c) => (
        <RowActions
          label={c.code}
          menu={[
            ...(canVerify(c) ? [{ label: 'Duyệt và đánh dấu đã xác minh', icon: Check, onClick: () => onApprove(c, true) }] : []),
            ...CODE_STATUSES.filter((s) => s !== c.status && s !== 'pending').map((s) => ({ label: `Chuyển sang ${CODE_STATUS[s].text}`, icon: ScanSearch, onClick: () => onStatus(c, s) })),
            { type: 'divider' as const },
            { label: 'Xóa code', icon: Trash2, variant: 'destructive' as const, onClick: () => onDelete(c) },
          ]}
        >
          {review && c.status === 'pending' && <>
            <IconButton label={`Đăng ${c.code}`} tooltip="Đăng" size="sm" variant="primary" icon={<Icon icon={Check} />} onClick={() => onApprove(c, false)} />
            <IconButton label={`Từ chối ${c.code}`} tooltip="Từ chối" size="sm" variant="secondary" icon={<Icon icon={X} />} onClick={() => onReject(c)} />
          </>}
          {review && c.status !== 'pending' && <>
            <IconButton label={`Đánh dấu ${c.code} còn hạn`} tooltip="Còn hạn" size="sm" variant="primary" icon={<Icon icon={Check} />} isDisabled={c.status === 'active'} onClick={() => onStatus(c, 'active')} />
            <IconButton label={`Đánh dấu ${c.code} hết hạn`} tooltip="Hết hạn" size="sm" variant="secondary" icon={<Icon icon={X} />} isDisabled={c.status === 'expired'} onClick={() => onStatus(c, 'expired')} />
          </>}
          <IconButton label={`Sửa ${c.code}`} tooltip="Sửa" size="sm" variant="ghost" icon={<Icon icon={PencilLine} />} onClick={() => onEdit(c)} />
        </RowActions>
      ),
    },
  ];
  return <Table data={rows} idKey="id" columns={columns} plugins={{ selection }} density="compact" dividers="rows" hasHover textOverflow="truncate" />;
}
