'use client';

import { Card } from '@astryxdesign/core/Card';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { ReactNode } from 'react';
import { Panel } from '@/ui/panel';
import { PAGE_TYPE } from '../labels';
import { PAGE_MAPS, slotOf, type MapRow, type PageMap, type Slot } from './ad-slots';
import { BannerChip, type BannerActions } from './banner-chip';
import type { Board } from './board-dnd';
import { unplaced } from './move-rules';
import { SlotCell } from './slot-cell';

/** Every page in outline with its banners in place: what a narrow screen shows instead of the preview. */
export function SlotOutline({ board, actions, onAdd }: { board: Board; actions: BannerActions; onAdd: (slot: Slot) => void }) {
  const { items, dragged, locked } = board;
  const lost = unplaced(items);
  const cell = (slot: Slot) => <SlotCell key={slot.key} slot={slot} items={items} dragged={dragged} busy={locked} actions={actions} onAdd={onAdd} />;
  return (
    <>
      {lost.length > 0 && (
        <Panel title="Chưa đặt chỗ" subtitle="Trang công khai không còn ô của các banner này nên chúng không hiện. Kéo vào một ô bên dưới hoặc xóa.">
          {lost.map((p) => <BannerChip key={p.id} banner={p} items={items} busy={locked} actions={actions} />)}
        </Panel>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {PAGE_MAPS.map((map) => <PageOutline key={map.page} map={map} cell={cell} />)}
      </div>
    </>
  );
}

function PageOutline({ map, cell }: { map: PageMap; cell: (slot: Slot) => ReactNode }) {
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
