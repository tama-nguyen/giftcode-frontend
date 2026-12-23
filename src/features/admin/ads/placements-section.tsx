'use client';

import { useState } from 'react';
import type { Placement } from '@/shared/api/contracts/admin';
import { PageSection } from '../shared/page-section';
import type { Slot } from './ad-slots';
import { PlacementDialog } from './placement-dialog';
import { SlotBoard } from './slot-board';

/** The banners of the public site on an outline of each page. */
export function PlacementsSection({ items, busy, onToggle, onDelete, onChanged }: { items: Placement[]; busy: boolean; onToggle: (p: Placement) => void; onDelete: (p: Placement) => void; onChanged: () => Promise<void> }) {
  const [editing, setEditing] = useState<Placement | Slot | null>(null);
  return (
    <PageSection id="placements" title="Vị trí quảng cáo" description="Kéo banner sang ô khác, kể cả ô của trang khác. Các ô có sẵn không bao giờ nằm giữa danh sách code còn hạn, và trang game chưa có code thì không hiện quảng cáo.">
      <SlotBoard items={items} busy={busy} onChanged={onChanged} onAdd={setEditing} onToggle={onToggle} onDelete={onDelete} onEdit={setEditing} />
      {editing && <PlacementDialog {...('id' in editing ? { banner: editing } : { slot: editing })} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void onChanged(); }} />}
    </PageSection>
  );
}
