'use client';

import { Button } from '@astryxdesign/core/Button';
import { closestCenter, DndContext, DragOverlay, KeyboardSensor, MeasuringStrategy, PointerSensor, pointerWithin, rectIntersection, useSensor, useSensors, type Announcements, type CollisionDetection, type DragEndEvent, type UniqueIdentifier } from '@dnd-kit/core';
import { useState, type ReactNode } from 'react';
import { movePlacement } from '@/shared/api/admin/ads';
import type { Placement, PlacementMove } from '@/shared/api/contracts/admin';
import { errorText } from '../errors';
import { PAGE_TYPE } from '../labels';
import { useAdminToast } from '../shared/toast';
import { slotId, slotOf, SLOTS, type Slot } from './ad-slots';
import { BannerGhost, bannerName, onPageId } from './banner-chip';
import { applyMove, isIn, moveTo, occupant, refusal } from './move-rules';

const slotById = (id: UniqueIdentifier | undefined) => SLOTS.find((s) => slotId(s) === id);
const at = (s: Slot) => `ô ${s.name}, ${PAGE_TYPE[s.page]}`;
const bannerId = (id: UniqueIdentifier) => String(id).replace(onPageId(''), '');

/** Marks the scrolling window of the preview: slots scrolled out of it cannot be dropped on. */
export const PREVIEW_WINDOW = 'data-preview-window';
export const PREVIEW_PAGE = 'preview-page';

/** With the preview on screen only it scrolls by itself: the tabs must not run from under the pointer. */
const canScroll = (el: Element) => !!el.closest(`[${PREVIEW_WINDOW}]`) || !document.querySelector(`[${PREVIEW_WINDOW}]`);

/** The slot under the pointer; from the keyboard, the one the banner covers most. */
const slotUnder: CollisionDetection = (args) => {
  const point = args.pointerCoordinates;
  if (!point) return rectIntersection(args);
  const seen = args.droppableContainers.filter(({ node }) => {
    const box = node.current?.closest(`[${PREVIEW_WINDOW}]`)?.getBoundingClientRect();
    return !box || (point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom);
  });
  const hits = pointerWithin({ ...args, droppableContainers: seen });
  // the page itself only makes the preview scroll at its edges, and the corner card lies on top of the page
  const slots = hits.filter((h) => h.id !== PREVIEW_PAGE);
  const corner = slots.filter((h) => slotById(h.id)?.partnerOnly);
  if (corner.length) return corner;
  if (slots.length < 2) return slots.length ? slots : hits;
  return closestCenter({ ...args, droppableContainers: seen.filter((c) => slots.some((h) => h.id === c.id)) });
};

export interface Board { items: Placement[]; dragged: Placement | null; locked: boolean; onMove: (banner: Placement, slot: Slot) => void }
type Props = { items: Placement[]; busy: boolean; onChanged: () => Promise<void>; children: (board: Board) => ReactNode };

/** Drag and drop of banners between slots: checks the move, shows it at once, saves it and offers Undo. How the slots look is up to `children`. */
export function BoardDnd({ items: saved, busy, onChanged, children }: Props) {
  const toast = useAdminToast();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  // the list as it will be, until the saved one is read again
  const [moving, setMoving] = useState<Placement[] | null>(null);
  const items = moving ?? saved;
  const byId = (id: UniqueIdentifier) => items.find((p) => p.id === bannerId(id));
  const dragged = draggedId ? (byId(draggedId) ?? null) : null;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor));
  const nameOf = (id: UniqueIdentifier) => { const p = byId(id); return p ? bannerName(p) : ''; };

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
    const banner = byId(active.id);
    const slot = slotById(over?.id);
    if (banner && slot) move(banner, slot);
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Đã nhấc ${nameOf(active.id)}.`,
    onDragOver: ({ active, over }) => {
      const slot = slotById(over?.id);
      const banner = byId(active.id);
      if (!slot || !banner) return 'Không ở trên ô nào.';
      return occupant(items, banner, slot) ? `Trên ${at(slot)}. Thả để đổi chỗ.` : `Trên ${at(slot)}.`;
    },
    onDragEnd: ({ active, over }) => { const slot = slotById(over?.id); return slot ? `Đã thả ${nameOf(active.id)} vào ${at(slot)}.` : `${nameOf(active.id)} ở lại chỗ cũ.`; },
    onDragCancel: ({ active }) => `Đã hủy. ${nameOf(active.id)} ở lại chỗ cũ.`,
  };
  return (
    <DndContext id="ad-slots" sensors={sensors} collisionDetection={slotUnder} autoScroll={{ canScroll }} measuring={{ droppable: { strategy: MeasuringStrategy.Always, frequency: 250 } }}
      onDragStart={({ active }) => setDraggedId(String(active.id))} onDragEnd={drop} onDragCancel={() => setDraggedId(null)}
      accessibility={{ announcements, screenReaderInstructions: { draggable: 'Nhấn phím cách để nhấc banner, phím mũi tên để di chuyển, phím cách lần nữa để thả, Escape để hủy. Hoặc dùng mục Chuyển tới trong menu của banner.' } }}>
      {children({ items, dragged, locked: busy || moving !== null, onMove: move })}
      <DragOverlay dropAnimation={null}>{dragged && <BannerGhost banner={dragged} />}</DragOverlay>
    </DndContext>
  );
}
