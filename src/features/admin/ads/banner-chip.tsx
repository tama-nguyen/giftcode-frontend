'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { useDraggable } from '@dnd-kit/core';
import type { Placement } from '@/shared/api/contracts/admin';
import { ArrowRight, GripVertical, PencilLine, Trash2 } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { PAGE_TYPE, PROVIDER } from '../labels';
import { RowActions } from '../shared/row-actions';
import { SLOTS, type Slot } from './ad-slots';
import { refusal } from './move-rules';
import { scheduleState } from './schedule';

export interface BannerActions { onMove: (p: Placement, slot: Slot) => void; onToggle: (p: Placement) => void; onEdit: (p: Placement) => void; onDelete: (p: Placement) => void }

export const bannerName = (p: Placement) => {
  const c = p.config;
  if (p.provider === 'adsense') return typeof c['slotId'] === 'string' ? `Đơn vị ${c['slotId']}` : 'Thiếu mã đơn vị';
  return typeof c['title'] === 'string' ? c['title'] : 'Chưa có tiêu đề';
};
const TIMING = { running: null, upcoming: 'Chưa tới lịch', ended: 'Đã hết lịch' } as const;
const facts = (p: Placement) => [PROVIDER[p.provider] ?? p.provider, p.locale ? p.locale.toUpperCase() : 'Mọi ngôn ngữ', TIMING[scheduleState(p)]].filter(Boolean).join(' · ');

/** One banner in its slot: drag it by the grip, or pick another slot in its menu. */
export function BannerChip({ banner, items, busy, actions }: { banner: Placement; items: Placement[]; busy: boolean; actions: BannerActions }) {
  const name = bannerName(banner);
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging } = useDraggable({ id: banner.id, disabled: busy });
  const targets = SLOTS.filter((s) => !(s.key === banner.slotKey && s.page === banner.pageType));
  return (
    <div ref={setNodeRef} data-banner={banner.id} className={cn(isDragging && 'opacity-40')}>
      <Card padding={2}>
        <HStack gap={2} vAlign="center">
          <Button ref={setActivatorNodeRef} {...listeners} aria-describedby={attributes['aria-describedby']} aria-roledescription={attributes['aria-roledescription']} label={`Kéo ${name}`} isIconOnly size="sm" variant="ghost" icon={<GripVertical />} isDisabled={busy} className="cursor-grab touch-none" />
          <StackItem size="fill" className="min-w-0"><BannerText banner={banner} /></StackItem>
          <Switch label={`Bật ${name}`} isLabelHidden size="sm" value={banner.enabled} isDisabled={busy} onChange={() => actions.onToggle(banner)} />
          <RowActions label={name} isDisabled={busy} menu={[
            { label: 'Sửa banner', icon: PencilLine, onClick: () => actions.onEdit(banner) },
            { type: 'section' as const, title: 'Chuyển tới', items: targets.map((s) => {
              const why = refusal(items, banner, s);
              return { label: `${PAGE_TYPE[s.page]}: ${s.name}`, icon: ArrowRight, isDisabled: !!why, description: why ?? undefined, onClick: () => actions.onMove(banner, s) };
            }) },
            { label: 'Xóa banner', icon: Trash2, variant: 'destructive' as const, onClick: () => actions.onDelete(banner) },
          ]} />
        </HStack>
      </Card>
    </div>
  );
}

/** What follows the pointer while dragging. */
export const BannerGhost = ({ banner }: { banner: Placement }) => <Card padding={3} elevation="high"><BannerText banner={banner} /></Card>;

function BannerText({ banner }: { banner: Placement }) {
  return (
    <VStack gap={0.5}>
      <Text weight="semibold" maxLines={1}>{bannerName(banner)}</Text>
      <Text type="supporting" color="secondary" maxLines={1}>{facts(banner)}</Text>
      {!banner.enabled && <HStack><Badge variant="neutral" label="Đang tắt" /></HStack>}
    </VStack>
  );
}
