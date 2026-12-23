'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { pixel, proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { useState } from 'react';
import type { Placement } from '@/shared/api/contracts/admin';
import { LayoutTemplate, Plus, Trash2 } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { PAGE_TYPE, PROVIDER } from '../labels';
import { SettingsSection } from '../shared/page-section';
import { RowActions } from '../shared/row-actions';
import { slotWhere } from './ad-slots';
import { PlacementDialog } from './placement-dialog';
import { ScheduleBadge } from './schedule-badge';

type Row = Placement & Record<string, unknown>;
const detail = (p: Placement) => {
  const c = p.config;
  return p.provider === 'adsense' ? (typeof c['slotId'] === 'string' ? `Đơn vị ${c['slotId']}` : 'Thiếu mã đơn vị') : typeof c['title'] === 'string' ? c['title'] : '';
};

export function PlacementsCard({ items, busy, onToggle, onDelete, onAdded }: { items: Placement[]; busy: boolean; onToggle: (p: Placement) => void; onDelete: (p: Placement) => void; onAdded: () => void }) {
  const [adding, setAdding] = useState(false);
  return (
    <SettingsSection id="placements" title="Vị trí quảng cáo" description="Chỗ quảng cáo được đặt trên trang công khai. Quảng cáo không bao giờ nằm giữa danh sách code còn hạn và không hiện ở game chưa có code." actions={<Button label="Thêm vị trí" size="sm" icon={<Icon icon={Plus} />} onClick={() => setAdding(true)} />}>
      <Panel flush>
        {!items.length ? <VStack padding={5}><EmptyState icon={<LayoutTemplate />} title="Chưa có vị trí nào" description="Thêm vị trí để bắt đầu hiện quảng cáo." isCompact /></VStack> : (
          <Table
            data={items as Row[]} idKey="id" density="compact" dividers="rows" hasHover textOverflow="truncate"
            columns={[
              { key: 'slotKey', header: 'Vị trí', width: proportional(2, { minWidth: 200 }), renderCell: (p) => <VStack gap={0.5}><Text type="code" weight="semibold" maxLines={1}>{p.slotKey}</Text><Text type="supporting" color="secondary" maxLines={1}>{slotWhere(p.slotKey) ?? 'Trang công khai chưa có vị trí này'}</Text></VStack> },
              { key: 'pageType', header: 'Trang', width: pixel(120), renderCell: (p) => <Text maxLines={1}>{PAGE_TYPE[p.pageType] ?? p.pageType}</Text> },
              { key: 'provider', header: 'Loại', width: proportional(1, { minWidth: 140 }), renderCell: (p) => <VStack gap={0.5}><Text maxLines={1}>{PROVIDER[p.provider] ?? p.provider}</Text><Text type="supporting" color="secondary" maxLines={1}>{detail(p)}</Text></VStack> },
              { key: 'startsAt', header: 'Lịch', width: proportional(1.2, { minWidth: 170 }), renderCell: (p) => <ScheduleBadge startsAt={p.startsAt} endsAt={p.endsAt} /> },
              { key: 'locale', header: 'Ngôn ngữ', width: pixel(88), renderCell: (p) => <Text>{p.locale ? p.locale.toUpperCase() : 'Mọi'}</Text> },
              { key: 'enabled', header: 'Bật', width: pixel(64), renderCell: (p) => <Switch label={`Bật vị trí ${p.slotKey}`} isLabelHidden size="sm" value={p.enabled} isDisabled={busy} onChange={() => onToggle(p)} /> },
              { key: 'actions', header: <VisuallyHidden>Thao tác</VisuallyHidden>, width: pixel(56), align: 'end', renderCell: (p) => <RowActions label={p.slotKey} isDisabled={busy} menu={[{ label: 'Xóa vị trí', icon: Trash2, variant: 'destructive' as const, onClick: () => onDelete(p) }]} /> },
            ]}
          />
        )}
      </Panel>
      {adding && <PlacementDialog onClose={() => setAdding(false)} onDone={() => { setAdding(false); onAdded(); }} />}
    </SettingsSection>
  );
}
