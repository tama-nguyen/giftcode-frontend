'use client';

import { TextArea } from '@astryxdesign/core/TextArea';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { editableText, isInfoSlug, type InfoSite } from '@/content/info-pages';
import { savePage, SITE_LOCALES, type PageTexts, type SiteLocale, type SitePage } from '@/shared/api/admin/site';
import { Panel } from '@/ui/panel';
import { useSiteCopy } from './copy';
import { LimitedInput } from './limited-input';
import { ImageField } from './image-field';
import { PageBody } from './page-body';
import { validImageUrl } from './rules';
import { SaveBar } from './save-bar';
import { useDraft } from './use-draft';
import { useStaleSave } from './use-stale-save';

/** The search and on-page texts of one public page, both languages side by side. */
export function PageEditor({ page, site, onSaved, onStale }: { page: SitePage; site: InfoSite; onSaved: () => Promise<void>; onStale: () => void }) {
  const c = useSiteCopy();
  const draft = useDraft(page);
  const { save, busy } = useStaleSave(savePage, onSaved, onStale);
  // only the information pages have a body; the others are lists of games and codes
  const info = isInfoSlug(page.key) ? page.key : null;
  const v = draft.value;
  const name = c.pages.name[page.key];
  const set = (l: SiteLocale, part: Partial<PageTexts>) => draft.set((p) => ({ ...p, translations: { ...p.translations, [l]: { ...p.translations[l], ...part } } }));
  return (
    <Panel title={`${c.pages.card}: ${name}`} subtitle={c.pages.cardText}
      footer={<HStack hAlign="end" width="100%"><SaveBar label={c.pages.save} dirty={draft.dirty} busy={busy} canSave={validImageUrl(v.ogImageUrl)} onSave={() => void save(v)} onReset={draft.reset} /></HStack>}>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        {SITE_LOCALES.map((l) => {
          const t = v.translations[l];
          const label = (text: string) => `${text} (${c.langs[l]})`;
          return (
            <VStack key={l} gap={4} hAlign="stretch">
              <Text weight="semibold">{c.langs[l]}</Text>
              <LimitedInput limit={70} label={label(c.pages.title)} value={t.title} onChange={(title) => set(l, { title })} />
              <TextArea label={label(c.pages.description)} rows={2} value={t.description} onChange={(description) => set(l, { description })} maxLength={170} htmlMaxLength={170} />
              <LimitedInput limit={120} label={label(c.pages.heading)} value={t.heading} onChange={(heading) => set(l, { heading })} />
              <TextArea label={label(c.pages.intro)} rows={2} value={t.intro} onChange={(intro) => set(l, { intro })} maxLength={400} htmlMaxLength={400} />
              {info && <PageBody label={label(c.pages.body)} description={info === 'privacy' ? `${c.pages.bodyHint} ${c.pages.privacyHint}` : c.pages.bodyHint} locale={l} value={t.body} builtIn={editableText(info, l, site)} onChange={(body) => set(l, { body })} />}
            </VStack>
          );
        })}
      </div>
      <ImageField label={c.pages.og} description={c.pages.ogHint} value={v.ogImageUrl} onChange={(ogImageUrl) => draft.patch({ ogImageUrl })} alt={name} ratio={1200 / 630} />
    </Panel>
  );
}
