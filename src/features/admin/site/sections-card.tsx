'use client';

import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { Fragment } from 'react';
import { saveProfile as sendProfile, type HomeSection, type SiteProfile } from '@/shared/api/admin/site';
import { ChevronDown } from '@/ui/icons/lucide';
import { Panel } from '@/ui/panel';
import { useSiteCopy } from './copy';
import { moved } from './rules';
import { SaveBar } from './save-bar';
import { useDraft } from './use-draft';
import { useStaleSave } from './use-stale-save';

/** Order, visibility and size of the home page blocks. Saved through the profile, which is sent whole. */
export function SectionsCard({ profile, onSaved, onStale }: { profile: SiteProfile; onSaved: () => Promise<void>; onStale: () => void }) {
  const c = useSiteCopy();
  const draft = useDraft<{ sections: HomeSection[] }>({ sections: profile.homeSections });
  const { save: saveProfile, busy } = useStaleSave(sendProfile, onSaved, onStale);
  const { sections } = draft.value;
  const change = (index: number, part: Partial<HomeSection>) => draft.patch({ sections: sections.map((s, i) => (i === index ? { ...s, ...part } : s)) });
  const save = () => saveProfile({ ...profile, homeSections: sections });
  return (
    <Panel title={c.home.sections} subtitle={c.home.sectionsText} footer={<HStack hAlign="end" width="100%"><SaveBar dirty={draft.dirty} busy={busy} onSave={() => void save()} onReset={draft.reset} /></HStack>}>
      <VStack gap={3} hAlign="stretch">
        {sections.map((s, i) => {
          const name = c.home.section[s.key];
          return (
            <Fragment key={s.key}>
              {i > 0 && <Divider />}
              <HStack gap={3} vAlign="center">
                <HStack gap={1}>
                  <Button label={c.home.up(name)} isIconOnly size="sm" variant="ghost" icon={<ChevronDown className="rotate-180" />} isDisabled={i === 0} onClick={() => draft.patch({ sections: moved(sections, i, -1) })} />
                  <Button label={c.home.down(name)} isIconOnly size="sm" variant="ghost" icon={<ChevronDown />} isDisabled={i === sections.length - 1} onClick={() => draft.patch({ sections: moved(sections, i, 1) })} />
                </HStack>
                <StackItem size="fill"><Text weight="medium" color={s.enabled ? 'primary' : 'secondary'}>{name}</Text></StackItem>
                <NumberInput label={c.home.limit(name)} isLabelHidden width={88} min={1} max={24} isIntegerOnly value={s.limit} onChange={(limit) => change(i, { limit })} />
                <Switch label={c.home.show(name)} isLabelHidden value={s.enabled} onChange={(enabled) => change(i, { enabled })} />
              </HStack>
            </Fragment>
          );
        })}
      </VStack>
    </Panel>
  );
}
