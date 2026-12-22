'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Switch } from '@astryxdesign/core/Switch';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { useState } from 'react';
import type { Placement } from '@/shared/api/contracts/admin';
import { LayoutTemplate, Plus, Trash2 } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { PAGE_TYPE, PROVIDER } from '../labels';
import { slotWhere } from './ad-slots';
import { PlacementDialog } from './placement-dialog';

type Row = Placement & Record<string, unknown>;
const detail = (p: Placement) => {
  const c = p.config;
  return p.provider === 'adsense' ? (typeof c['slotId'] === 'string' ? `Đơn vị ${c['slotId']}` : 'Thiếu mã đơn vị') : typeof c['title'] === 'string' ? c['title'] : '';
};

export function PlacementsCard({ items, busy, onToggle, onDelete, onAdded }: { items: Placement[]; busy: boolean; onToggle: (p: Placement) => void; onDelete: (p: Placement) => void; onAdded: () => void }) {
  const [adding, setAdding] = useState(false);
  return (
    <Panel id="placements" title="Vị trí quảng cáo" subtitle="Quảng cáo không bao giờ nằm giữa danh sách code còn hạn và không hiện ở game chưa có code." actions={<Button label="Thêm vị trí" size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={() => setAdding(true)} />}>
      {!items.length ? <div className="pb-6"><EmptyState icon={<LayoutTemplate />} title="Chưa có vị trí nào" description="Thêm vị trí để bắt đầu hiện quảng cáo." isCompact /></div> : (
        <div className="sticky-table border-t border-border">
          <Table
            data={items as Row[]} idKey="id" density="compact" dividers="rows" hasHover textOverflow="truncate"
            columns={[
              { key: 'slot_key', header: 'Vị trí', width: proportional(2, { minWidth: 220 }), renderCell: (p) => <div className="min-w-0 py-0.5"><p className="truncate font-mono text-small font-semibold">{p.slot_key}</p><p className="truncate text-meta text-fg-muted">{slotWhere(p.slot_key) ?? 'Trang công khai chưa có vị trí này'}</p></div> },
              { key: 'page_type', header: 'Trang', width: pixel(140), renderCell: (p) => PAGE_TYPE[p.page_type] ?? p.page_type },
              { key: 'provider', header: 'Loại', width: proportional(1, { minWidth: 180 }), renderCell: (p) => <div className="flex min-w-0 items-center gap-2"><Badge variant="neutral" label={PROVIDER[p.provider] ?? p.provider} /><span className="truncate text-small text-fg-muted">{detail(p)}</span></div> },
              { key: 'locale', header: 'Ngôn ngữ', width: pixel(96), renderCell: (p) => (p.locale ? p.locale.toUpperCase() : 'Mọi') },
              { key: 'enabled', header: 'Bật', width: pixel(72), renderCell: (p) => <Switch label={`Bật vị trí ${p.slot_key}`} isLabelHidden size="sm" value={p.enabled} isDisabled={busy} onChange={() => onToggle(p)} /> },
              { key: 'actions', header: <span className="sr-only">Thao tác</span>, width: pixel(64), align: 'end', renderCell: (p) => <IconButton label={`Xóa vị trí ${p.slot_key}`} size="sm" variant="ghost" icon={<Trash2 className="size-4" aria-hidden />} isDisabled={busy} onClick={() => onDelete(p)} /> },
            ]}
          />
        </div>
      )}
      {adding && <PlacementDialog onClose={() => setAdding(false)} onDone={() => { setAdding(false); onAdded(); }} />}
    </Panel>
  );
}
