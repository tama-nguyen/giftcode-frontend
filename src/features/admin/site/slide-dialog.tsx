'use client';

import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { DateTimeInput, type ISODateTimeString } from '@astryxdesign/core/DateTimeInput';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { createSpotlight, SITE_LOCALES, updateSpotlight, type SiteLocale, type Spotlight, type SpotlightInput } from '@/shared/api/admin/site';
import type { GameItem } from '@/shared/api/contracts/admin';
import { useAction } from '../hooks';
import { FormDialog, Wide } from '../shared/form-dialog';
import { gameName, GameSelect } from '../shared/game-select';
import { useSiteCopy } from './copy';
import { ImageField } from './image-field';
import { isoToLocal, localToIso, validCtaUrl, validSchedule, validSpotlight } from './rules';
import { SlidePreview } from './slide-preview';
import { SlideTextFields } from './slide-text-fields';

const EMPTY_TEXTS = { kicker: '', title: '', description: '', ctaLabel: '' };
const EMPTY: SpotlightInput = { gameId: '', imageUrl: '', logoUrl: '', texts: { vi: EMPTY_TEXTS, en: EMPTY_TEXTS }, ctaUrl: '', enabled: true, startsAt: null, endsAt: null };

/** Add a slide, or edit `slide`. The preview follows the language tab being typed. */
export function SlideDialog({ slide, games, onClose, onDone }: { slide?: Spotlight; games: GameItem[]; onClose: () => void; onDone: () => void }) {
  const c = useSiteCopy();
  const [value, setValue] = useState<SpotlightInput>(() => slide ?? EMPTY);
  const [locale, setLocale] = useState<SiteLocale>('vi');
  const { run, busy } = useAction();
  const patch = (part: Partial<SpotlightInput>) => setValue((v) => ({ ...v, ...part }));
  const game = games.find((g) => g.id === value.gameId);
  const alt = value.texts.vi.title || value.texts.en.title || (game ? gameName(game) : c.dialog.banner);
  const scheduleOk = validSchedule(value.startsAt, value.endsAt);
  async function submit() {
    if (await run(() => (slide ? updateSpotlight(slide.id, value) : createSpotlight(value)), slide ? c.saved : c.slides.added)) onDone();
  }
  const date = (key: 'startsAt' | 'endsAt', label: string) => (
    <DateTimeInput label={label} isOptional hasClear hourFormat="24h" value={(isoToLocal(value[key]) || undefined) as ISODateTimeString | undefined} onChange={(v) => patch({ [key]: localToIso(v) })}
      status={key === 'endsAt' && !scheduleOk ? { type: 'error', message: c.dialog.scheduleError } : undefined} />
  );
  return (
    <FormDialog title={slide ? c.dialog.edit : c.dialog.create} subtitle={c.dialog.subtitle} width={760} onClose={onClose} onSubmit={() => void submit()} submitLabel={slide ? c.dialog.submitEdit : c.dialog.submitCreate} busy={busy} canSubmit={validSpotlight(value)}>
      <Wide><SlidePreview slide={value} locale={locale} fallbackTitle={game ? gameName(game) : c.slides.untitled} /></Wide>
      <ImageField label={c.dialog.banner} description={c.dialog.bannerHint} value={value.imageUrl} onChange={(imageUrl) => patch({ imageUrl })} alt={alt} isRequired />
      <ImageField label={c.dialog.logo} description={c.dialog.logoHint} value={value.logoUrl} onChange={(logoUrl) => patch({ logoUrl })} alt={`Logo ${alt}`} />
      <GameSelect label={c.dialog.game} games={games} value={value.gameId} onChange={(gameId) => patch({ gameId })} anyLabel={c.slides.noGame} />
      <TextInput label={c.dialog.ctaUrl} description={c.dialog.ctaUrlHint} placeholder="https://" value={value.ctaUrl} onChange={(ctaUrl) => patch({ ctaUrl })} hasSpellCheck={false}
        status={validCtaUrl(value.ctaUrl) ? undefined : { type: 'error', message: c.dialog.ctaUrlError }} />
      <Wide>
        <TabList value={locale} onChange={(l) => setLocale(l as SiteLocale)} hasDivider role="tablist">
          {SITE_LOCALES.map((l) => <Tab key={l} value={l} label={c.langs[l]} panelId={`slide-${l}`} />)}
        </TabList>
      </Wide>
      <Wide>
        <div id={`slide-${locale}`} role="tabpanel">
          <SlideTextFields key={locale} texts={value.texts[locale]} onChange={(part) => setValue((v) => ({ ...v, texts: { ...v.texts, [locale]: { ...v.texts[locale], ...part } } }))} />
        </div>
      </Wide>
      {date('startsAt', c.dialog.starts)}
      {date('endsAt', c.dialog.ends)}
      <Wide><CheckboxInput label={c.dialog.enabled} value={value.enabled} onChange={(enabled) => patch({ enabled })} /></Wide>
    </FormDialog>
  );
}
