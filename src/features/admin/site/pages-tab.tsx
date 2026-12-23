'use client';

import { Selector } from '@astryxdesign/core/Selector';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { useState } from 'react';
import type { InfoSite } from '@/content/info-pages';
import { PAGE_KEYS, type PageKey, type SitePage } from '@/shared/api/admin/site';
import { useSiteCopy } from './copy';
import { PageEditor } from './page-editor';

/** One editor per page. Editors already opened stay mounted, so switching pages keeps what was typed. */
export function PagesTab({ pages, site, current, onPick, onSaved, onStale }: { pages: SitePage[]; site: InfoSite; current: PageKey; onPick: (key: PageKey) => void; onSaved: () => Promise<void>; onStale: () => void }) {
  const c = useSiteCopy();
  const [opened, setOpened] = useState<PageKey[]>([current]);
  if (!opened.includes(current)) setOpened([...opened, current]);
  return (
    <VStack gap={4} hAlign="stretch">
      <HStack><Selector label={c.pages.pick} width={280} options={PAGE_KEYS.map((k) => ({ value: k, label: c.pages.name[k] }))} value={current} onChange={(k) => onPick(k as PageKey)} /></HStack>
      {pages.filter((p) => opened.includes(p.key)).map((p) => (
        <div key={p.key} hidden={p.key !== current}><PageEditor page={p} site={site} onSaved={onSaved} onStale={onStale} /></div>
      ))}
    </VStack>
  );
}
