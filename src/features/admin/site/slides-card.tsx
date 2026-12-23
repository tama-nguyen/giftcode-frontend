'use client';

import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { VStack } from '@astryxdesign/core/Stack';
import { Fragment, useState } from 'react';
import { deleteSpotlight, MAX_SPOTLIGHTS, reorderSpotlights, setSpotlightEnabled, type Spotlight } from '@/shared/api/admin/site';
import { LayoutTemplate, Plus } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useAction } from '../hooks';
import { useAdminI18n } from '../i18n';
import { useConfirm } from '../shared/confirm';
import { gameName, useGames } from '../shared/game-select';
import { useSiteCopy } from './copy';
import { moved } from './rules';
import { SlideDialog } from './slide-dialog';
import { SlideRow } from './slide-row';

/** The hero slides: each change here is saved at once. */
export function SlidesCard({ slides, onChanged }: { slides: Spotlight[]; onChanged: () => Promise<void> }) {
  const c = useSiteCopy();
  const { locale } = useAdminI18n();
  const { games } = useGames();
  const { run, busy } = useAction();
  const confirm = useConfirm();
  // 'new', the slide being edited, or nothing
  const [editing, setEditing] = useState<Spotlight | 'new' | null>(null);
  const act = async (fn: () => Promise<unknown>, done: string) => { if (await run(fn, done)) await onChanged(); };
  const gameOf = (s: Spotlight) => games.find((g) => g.id === s.gameId);
  const titleOf = (s: Spotlight) => {
    const game = gameOf(s);
    return s.texts[locale].title || s.texts.vi.title || s.texts.en.title || (game ? gameName(game) : c.slides.untitled);
  };
  async function remove(s: Spotlight) {
    if ((await confirm({ title: c.slides.removeTitle(titleOf(s)), confirm: c.slides.removeConfirm, danger: true })).ok) await act(() => deleteSpotlight(s.id), c.slides.removed);
  }
  const add = <Button label={c.slides.add} icon={<Plus />} variant="primary" isDisabled={slides.length >= MAX_SPOTLIGHTS} onClick={() => setEditing('new')} />;
  return (
    <Panel title={c.slides.title} subtitle={c.slides.text(slides.length)} actions={add}>
      {slides.length === 0 && <EmptyState icon={<LayoutTemplate />} title={c.slides.empty} description={c.slides.emptyText} />}
      <VStack gap={4} hAlign="stretch">
        {slides.map((s, i) => {
          const game = gameOf(s);
          return (
            <Fragment key={s.id}>
              {i > 0 && <Divider />}
              <SlideRow slide={s} title={titleOf(s)} game={game ? gameName(game) : c.slides.noGame} isFirst={i === 0} isLast={i === slides.length - 1} busy={busy}
                onMove={(by) => void act(() => reorderSpotlights(moved(slides, i, by).map((x) => x.id)), c.slides.reordered)}
                onToggle={(enabled) => void act(() => setSpotlightEnabled(s.id, enabled), enabled ? c.slides.turnedOn : c.slides.turnedOff)}
                onEdit={() => setEditing(s)} onDelete={() => void remove(s)} />
            </Fragment>
          );
        })}
      </VStack>
      {editing && <SlideDialog slide={editing === 'new' ? undefined : editing} games={games} onClose={() => setEditing(null)} onDone={() => { setEditing(null); void onChanged(); }} />}
    </Panel>
  );
}
