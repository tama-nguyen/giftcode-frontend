'use client';

import { Tab, TabList } from '@astryxdesign/core/TabList';
import { useDndMonitor, useDroppable } from '@dnd-kit/core';
import { useEffect, useRef } from 'react';
import type { PageType } from '@/shared/api/admin/ads';
import { PAGE_TYPE } from '../labels';
import { PAGE_MAPS } from './ad-slots';

const TAB = 'tab:';
const HOLD_MS = 450;

/** The pages with ad slots. A banner held over a tab opens it, so it can be dropped on another page. */
export function PageTabs({ page, onChange }: { page: PageType; onChange: (page: PageType) => void }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stop = () => clearTimeout(timer.current);
  useDndMonitor({
    onDragOver: ({ over }) => {
      stop();
      const id = String(over?.id ?? '');
      if (id.startsWith(TAB)) timer.current = setTimeout(() => onChange(id.slice(TAB.length) as PageType), HOLD_MS);
    },
    onDragEnd: stop,
    onDragCancel: stop,
  });
  useEffect(() => stop, []);
  return (
    <TabList value={page} onChange={(p) => onChange(p as PageType)} aria-label="Trang xem trước">
      {PAGE_MAPS.map((m) => <DropTab key={m.page} page={m.page} />)}
    </TabList>
  );
}

function DropTab({ page }: { page: PageType }) {
  const { setNodeRef } = useDroppable({ id: `${TAB}${page}` });
  return <Tab ref={setNodeRef} value={page} label={PAGE_TYPE[page]!} />;
}
