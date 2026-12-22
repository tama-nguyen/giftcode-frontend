'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { IconButton } from '@astryxdesign/core/IconButton';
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

/** Codes as a dense Astryx Table: selection, mono codes, status badges, relative times, row menu. */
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
  const columns: TableColumn<Row>[] = [
    {
      key: 'code_raw', header: 'Code', width: proportional(1.3, { minWidth: 190 }),
      renderCell: (c) => (
        <div className="min-w-0 py-0.5">
          <p data-code-text className="truncate font-mono text-body font-bold text-fg-brand" title={c.code_raw}>{c.code_raw}</p>
          <p className="truncate text-meta text-fg-muted">{names.get(c.game_slug) ?? c.game_slug}{c.region_scope !== 'global' && ` · ${c.region_scope}`}</p>
        </div>
      ),
    },
    { key: 'rewards', header: 'Phần thưởng', width: proportional(1.5, { minWidth: 180 }), renderCell: (c) => c.rewards ? <span title={c.rewards}>{c.rewards}</span> : <span className="text-fg-subtle">Chưa ghi</span> },
    { key: 'status', header: m.common.status, width: pixel(150), renderCell: (c) => <div className="flex flex-wrap items-center gap-1"><CodeStatusBadge status={c.status} />{c.needs_review && <Badge variant="warning" label="Cần xem lại" />}</div> },
    { key: 'expires_at', header: 'Hết hạn', width: pixel(120), renderCell: (c) => c.expires_at ? <span className="tabular-nums" title={c.expires_at}>{dateOnly(c.expires_at)}</span> : <span className="text-fg-subtle">Chưa rõ</span> },
    { key: 'discovered_at', header: 'Phát hiện', width: pixel(120), renderCell: (c) => <span className="text-fg-muted"><When iso={c.discovered_at} /></span> },
    { key: 'last_verified_at', header: 'Xác minh', width: pixel(120), renderCell: (c) => <span className="text-fg-muted"><When iso={c.last_verified_at} /></span> },
    { key: 'confidence_score', header: 'Tin cậy', width: pixel(88), align: 'end', renderCell: (c) => <span className="font-semibold tabular-nums">{num(Math.round(Number(c.confidence_score)))}</span> },
    { key: 'source_count', header: 'Nguồn', width: pixel(72), align: 'end', renderCell: (c) => <span className="tabular-nums text-fg-muted">{num(c.source_count)}</span> },
    {
      key: 'actions', header: <span className="sr-only">{m.common.actions}</span>, width: pixel(review ? 280 : 96), align: 'end',
      renderCell: (c) => (
        <div className="flex items-center justify-end gap-1">
          {review && c.status === 'PENDING' && <><Button label="Đăng" size="sm" variant="primary" icon={<Check className="size-4" aria-hidden />} onClick={() => onStatus(c, 'ANNOUNCED')} /><Button label="Từ chối" size="sm" icon={<X className="size-4" aria-hidden />} onClick={() => onStatus(c, 'REJECTED')} /></>}
          {review && c.status !== 'PENDING' && <><Button label="Còn hạn" size="sm" variant="primary" isDisabled={c.status === 'ACTIVE'} onClick={() => onStatus(c, 'ACTIVE')} /><Button label="Hết hạn" size="sm" isDisabled={c.status === 'EXPIRED'} onClick={() => onStatus(c, 'EXPIRED')} /></>}
          <IconButton label={`Sửa ${c.code_raw}`} size="sm" variant="ghost" icon={<PencilLine className="size-4" aria-hidden />} onClick={() => onEdit(c)} />
          <DropdownMenu
            alignment="end"
            hasChevron={false}
            button={{ label: `Thao tác với ${c.code_raw}`, variant: 'ghost', size: 'sm', isIconOnly: true, icon: <Ellipsis className="size-4" aria-hidden /> }}
            items={[
              ...CODE_STATUSES.filter((s) => s !== c.status && s !== 'PENDING').map((s) => ({ label: `Chuyển sang ${CODE_STATUS[s].text}`, icon: <ScanSearch className="size-4" aria-hidden />, onClick: () => onStatus(c, s) })),
              { type: 'divider' as const },
              { label: 'Xóa code', icon: <Trash2 className="size-4" aria-hidden />, variant: 'destructive' as const, onClick: () => onDelete(c) },
            ]}
          />
        </div>
      ),
    },
  ];
  return <Table data={rows} idKey="id" columns={columns} plugins={{ selection }} density="compact" dividers="rows" hasHover isStriped textOverflow="truncate" />;
}
