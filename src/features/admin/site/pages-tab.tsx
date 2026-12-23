'use client';

import { Selector } from '@astryxdesign/core/Selector';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { useState } from 'react';
import { PAGE_KEYS, type PageKey, type SitePage } from '@/shared/api/admin/site';
import { useSiteCopy } from './copy';
import { PageEditor } from './page-editor';

/** One editor per page. Editors already opened stay mounted, so switching pages keeps what was typed. */
export function PagesTab({ pages, current, onPick, onSaved }: { pages: SitePage[]; current: PageKey; onPick: (key: PageKey) => void; onSaved: () => Promise<void> }) {
  const c = useSiteCopy();
  const [opened, setOpened] = useState<PageKey[]>([current]);
  if (!opened.includes(current)) setOpened([...opened, current]);
  return (
    <VStack gap={4} hAlign="stretch">
      <HStack><Selector label={c.pages.pick} width={280} options={PAGE_KEYS.map((k) => ({ value: k, label: c.pages.name[k] }))} value={current} onChange={(k) => onPick(k as PageKey)} /></HStack>
      {pages.filter((p) => opened.includes(p.key)).map((p) => (
        <div key={p.key} hidden={p.key !== current}><PageEditor page={p} onSaved={onSaved} /></div>
      ))}
    </VStack>
  );
}
