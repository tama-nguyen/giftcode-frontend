'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import type { Placement } from '@/shared/api/contracts/admin';
import { Plus } from '@/ui/icons/lucide';
import { cn } from '@/ui/lib/cn';
import { slotId, type Slot } from './ad-slots';
import { bannerName, BannerMenu, onPageId, type BannerActions } from './banner-chip';
import type { Board } from './board-dnd';
import { dropHint } from './move-rules';
import type { Spot } from './page-frame';

type Props = { spot: Spot; slot: Slot; banner: Placement | null; board: Board; actions: BannerActions; onAdd: (slot: Slot) => void };

/** Lies over a slot of the preview: takes drops, lets its banner be dragged away, and holds the slot's name and menu. */
export function SpotOverlay({ spot, slot, banner, board, actions, onAdd }: Props) {
  const { items, dragged, locked } = board;
  const { away, why, text } = dropHint(items, dragged, slot);
  const { setNodeRef: dropRef, isOver } = useDroppable({ id: slotId(slot), disabled: !!why });
  // the list beside the page is the way in for keyboards, so this copy stays out of the tab order
  const { setNodeRef: dragRef, listeners } = useDraggable({ id: onPageId(banner?.id ?? slot.key), disabled: locked || !banner });
  const { key: _key, ...box } = spot;
  return (
    <div ref={dropRef} role="group" aria-label={`Ô ${slot.name}`} style={box}
      className={cn('absolute outline-2 outline-offset-2 outline-dashed', isOver ? 'outline-solid outline-brand' : away && !why ? 'outline-brand' : 'outline-border-strong', why && 'opacity-50')}>
      <div ref={dragRef} {...listeners} data-grab={banner?.id} className={cn('absolute inset-0', banner && 'cursor-grab touch-none')} />
      <span className="absolute -top-3 left-2 max-w-full">
        <Card padding={1} elevation="low"><Text type="supporting" weight="semibold" maxLines={1}>{away ? `${slot.name}: ${text}` : slot.name}</Text></Card>
      </span>
      {!away && (
        <span className="absolute -top-3 right-2">
          <Card padding={0} elevation="low">
            <HStack>
              {banner ? <BannerMenu banner={banner} items={items} busy={locked} actions={actions} label={`${bannerName(banner)} trên trang`} /> : <Button label={`Thêm banner vào ô ${slot.name}`} isIconOnly size="sm" variant="ghost" icon={<Plus />} isDisabled={locked} onClick={() => onAdd(slot)} />}
            </HStack>
          </Card>
        </span>
      )}
    </div>
  );
}
