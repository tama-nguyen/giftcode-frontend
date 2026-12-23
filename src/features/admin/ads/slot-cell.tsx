'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useDroppable } from '@dnd-kit/core';
import type { Placement } from '@/shared/api/contracts/admin';
import { Plus } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import type { Slot } from './ad-slots';
import { BannerChip, type BannerActions } from './banner-chip';
import { isIn, occupant, refusal } from './move-rules';

type Props = { slot: Slot; items: Placement[]; dragged: Placement | null; busy: boolean; actions: BannerActions; onAdd: (slot: Slot) => void };

/** A place for banners on the page outline. While one is dragged it says what a drop here does, or why it cannot. */
export function SlotCell({ slot, items, dragged, busy, actions, onAdd }: Props) {
  const away = dragged && !isIn(dragged, slot) ? dragged : null;
  const why = away && refusal(items, away, slot);
  const { setNodeRef, isOver } = useDroppable({ id: `${slot.page}/${slot.key}`, disabled: !!why });
  const banners = items.filter((p) => isIn(p, slot));
  const hint = !away ? (slot.desktopOnly ? 'Chỉ hiện trên máy tính' : slot.partnerOnly ? 'Không nhận AdSense' : null) : (why ?? (occupant(items, away, slot) ? 'Thả để đổi chỗ hai banner' : 'Thả vào đây'));
  return (
    <div ref={setNodeRef} data-slot-cell={slot.key} role="group" aria-label={`Ô ${slot.name}`} className={cn(why && 'opacity-50')}>
      <Card variant={away && !why && isOver ? 'purple' : 'muted'} padding={2}>
        <VStack gap={2} hAlign="stretch">
          <HStack gap={2} vAlign="center" paddingInline={1}>
            <StackItem size="fill">
              <HStack gap={2} wrap="wrap" vAlign="center"><Text type="supporting" weight="semibold">{slot.name}</Text>{hint && <Text type="supporting" color="secondary">{hint}</Text>}</HStack>
            </StackItem>
            <Button label={`Thêm banner vào ô ${slot.name}`} isIconOnly size="sm" variant="ghost" icon={<Plus />} isDisabled={busy} onClick={() => onAdd(slot)} />
          </HStack>
          {banners.map((p) => <BannerChip key={p.id} banner={p} items={items} busy={busy} actions={actions} />)}
        </VStack>
      </Card>
    </div>
  );
}
