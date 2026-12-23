'use client';

import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, rectIntersection, useSensor, useSensors, type Announcements, type CollisionDetection, type DragEndEvent, type UniqueIdentifier } from '@dnd-kit/core';
import { useState } from 'react';
import { movePlacement } from '@/shared/api/admin/ads';
import type { Placement, PlacementMove } from '@/shared/api/contracts/admin';
import { Panel } from '@/ui/panel';
import { errorText } from '../errors';
import { PAGE_TYPE } from '../labels';
import { useAdminToast } from '../shared/toast';
import { PAGE_MAPS, slotOf, SLOTS, type MapRow, type PageMap, type Slot } from './ad-slots';
import { BannerChip, BannerGhost, bannerName, type BannerActions } from './banner-chip';
import { applyMove, isIn, moveTo, occupant, refusal, unplaced } from './move-rules';
import { SlotCell } from './slot-cell';

const slotById = (id: UniqueIdentifier | undefined) => SLOTS.find((s) => `${s.page}/${s.key}` === id);
const at = (s: Slot) => `ô ${s.name}, ${PAGE_TYPE[s.page]}`;
/** The slot under the pointer; from the keyboard, the one the banner covers most. */
const slotUnder: CollisionDetection = (args) => (args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args));

type Props = { items: Placement[]; busy: boolean; onChanged: () => Promise<void>; onAdd: (slot: Slot) => void } & Omit<BannerActions, 'onMove'>;

/** Every page in outline with its banners in place. Drag one to another slot, on any page; a banner already there trades places. */
export function SlotBoard({ items: saved, busy, onChanged, onAdd, ...rest }: Props) {
  const toast = useAdminToast();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  // the list as it will be, until the saved one is read again
  const [moving, setMoving] = useState<Placement[] | null>(null);
  const items = moving ?? saved;
  const dragged = items.find((p) => p.id === draggedId) ?? null;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor));
  const nameOf = (id: UniqueIdentifier) => { const p = items.find((x) => x.id === id); return p ? bannerName(p) : ''; };

  async function send(banner: Placement, move: PlacementMove, shown: Placement[], done: string, undo?: () => void) {
    setMoving(shown);
    try {
      await movePlacement(banner.id, move);
      toast.success(done, undo && <Button label="Hoàn tác" size="sm" variant="ghost" onClick={undo} />);
    } catch (e) {
      toast.error(errorText(e));
    }
    await onChanged();
    setMoving(null);
  }
  function move(banner: Placement, slot: Slot) {
    if (refusal(items, banner, slot)) return;
    const there = moveTo(items, banner, slot);
    const after = applyMove(items, banner, there);
    const from = slotOf(banner.slotKey);
    const moved = after.find((p) => p.id === banner.id)!;
    // a banner that came from a slot the site no longer has cannot go back
    const undo = from && isIn(banner, from) ? () => void send(moved, moveTo(after, moved, from), items, 'Đã đưa về chỗ cũ.') : undefined;
    void send(banner, there, after, there.swapWithId ? 'Đã đổi chỗ hai banner.' : `Đã chuyển tới ${at(slot)}.`, undo);
  }
  function drop({ active, over }: DragEndEvent) {
    setDraggedId(null);
    const banner = items.find((p) => p.id === active.id);
    const slot = slotById(over?.id);
    if (banner && slot) move(banner, slot);
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Đã nhấc ${nameOf(active.id)}.`,
    onDragOver: ({ active, over }) => {
      const slot = slotById(over?.id);
      const banner = items.find((p) => p.id === active.id);
      if (!slot || !banner) return 'Không ở trên ô nào.';
      return occupant(items, banner, slot) ? `Trên ${at(slot)}. Thả để đổi chỗ.` : `Trên ${at(slot)}.`;
    },
    onDragEnd: ({ active, over }) => { const slot = slotById(over?.id); return slot ? `Đã thả ${nameOf(active.id)} vào ${at(slot)}.` : `${nameOf(active.id)} ở lại chỗ cũ.`; },
    onDragCancel: ({ active }) => `Đã hủy. ${nameOf(active.id)} ở lại chỗ cũ.`,
  };
  const actions: BannerActions = { ...rest, onMove: move };
  const locked = busy || moving !== null;
  const lost = unplaced(items);
  const cell = (slot: Slot) => <SlotCell key={slot.key} slot={slot} items={items} dragged={dragged} busy={locked} actions={actions} onAdd={onAdd} />;
  return (
    <DndContext id="ad-slots" sensors={sensors} collisionDetection={slotUnder} onDragStart={({ active }) => setDraggedId(String(active.id))} onDragEnd={drop} onDragCancel={() => setDraggedId(null)}
      accessibility={{ announcements, screenReaderInstructions: { draggable: 'Nhấn phím cách để nhấc banner, phím mũi tên để di chuyển, phím cách lần nữa để thả, Escape để hủy. Hoặc dùng mục Chuyển tới trong menu của banner.' } }}>
      {lost.length > 0 && (
        <Panel title="Chưa đặt chỗ" subtitle="Trang công khai không còn ô của các banner này nên chúng không hiện. Kéo vào một ô bên dưới hoặc xóa.">
          {lost.map((p) => <BannerChip key={p.id} banner={p} items={items} busy={locked} actions={actions} />)}
        </Panel>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {PAGE_MAPS.map((map) => <PageOutline key={map.page} map={map} cell={cell} />)}
      </div>
      <DragOverlay dropAnimation={null}>{dragged && <BannerGhost banner={dragged} />}</DragOverlay>
    </DndContext>
  );
}

function PageOutline({ map, cell }: { map: PageMap; cell: (slot: Slot) => React.ReactNode }) {
  const row = (r: MapRow) => (typeof r === 'string' ? <Card key={r} padding={3}><Text type="supporting" color="secondary">{r}</Text></Card> : cell(slotOf(r.slot)!));
  return (
    <Panel title={PAGE_TYPE[map.page]} className={map.aside && 'xl:col-span-2'}>
      <div className={map.aside ? 'grid items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : undefined}>
        <VStack gap={3} hAlign="stretch">{map.main.map(row)}</VStack>
        {map.aside && <VStack gap={3} hAlign="stretch">{map.aside.map(row)}</VStack>}
      </div>
    </Panel>
  );
}
