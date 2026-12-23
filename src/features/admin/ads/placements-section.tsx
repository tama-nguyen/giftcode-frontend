'use client';

import { useMediaQuery } from '@astryxdesign/core/hooks';
import { useState } from 'react';
import type { GameItem, Placement } from '@/shared/api/contracts/admin';
import { PageSection } from '../shared/page-section';
import type { Slot } from './ad-slots';
import { BoardDnd } from './board-dnd';
import { LivePreview } from './live-preview';
import { PlacementDialog } from './placement-dialog';
import { SlotOutline } from './slot-outline';

/** The banners of the public site, on the real pages; on a narrow screen, on an outline of each page. */
export function PlacementsSection({ items, games, busy, onToggle, onDelete, onChanged }: { items: Placement[]; games: GameItem[]; busy: boolean; onToggle: (p: Placement) => void; onDelete: (p: Placement) => void; onChanged: () => Promise<void> }) {
  const [editing, setEditing] = useState<Placement | Slot | null>(null);
  const wide = useMediaQuery('(min-width: 1024px)');
  return (
    <PageSection id="placements" title="Vị trí quảng cáo" description="Kéo banner sang ô khác, kể cả ô của trang khác. Các ô có sẵn không bao giờ nằm giữa danh sách code còn hạn, và trang game chưa có code thì không hiện quảng cáo.">
      <BoardDnd items={items} busy={busy} onChanged={onChanged}>
        {(board) => {
          const actions = { onMove: board.onMove, onToggle, onDelete, onEdit: setEditing };
          return wide ? <LivePreview board={board} games={games} actions={actions} onAdd={setEditing} /> : <SlotOutline board={board} actions={actions} onAdd={setEditing} />;
        }}
      </BoardDnd>
      {editing && <PlacementDialog {...('id' in editing ? { banner: editing } : { slot: editing })} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void onChanged(); }} />}
    </PageSection>
  );
}
