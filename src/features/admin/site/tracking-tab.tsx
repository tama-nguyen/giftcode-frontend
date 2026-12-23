'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { HStack } from '@astryxdesign/core/Stack';
import { TextInput } from '@astryxdesign/core/TextInput';
import { saveTracking, type Tracking } from '@/shared/api/admin/site';
import { Panel } from '@/ui/panel';
import { useAction } from '../hooks';
import { SettingsSection } from '../shared/page-section';
import { useSiteCopy } from './copy';
import { validTrackingId } from './rules';
import { SaveBar } from './save-bar';
import { useDraft } from './use-draft';

const FIELDS = [['ga4MeasurementId', 'G-XXXXXXXX'], ['googleAdsId', 'AW-123456789'], ['googleAdsLabel', 'AbCdEfGh123'], ['gtmContainerId', 'GTM-XXXXXXX']] as const;

export function TrackingTab({ tracking, onSaved }: { tracking: Tracking; onSaved: () => Promise<void> }) {
  const c = useSiteCopy();
  const draft = useDraft(tracking);
  const { run, busy } = useAction();
  const v = draft.value;
  const canSave = FIELDS.every(([key]) => validTrackingId(key, v[key]));
  async function save() {
    if (await run(() => saveTracking(v), c.saved)) await onSaved();
  }
  return (
    <SettingsSection id="tracking" title={c.tracking.title} description={c.tracking.text}>
      <Banner status="info" title={c.tracking.consent} />
      <Panel footer={<HStack hAlign="end" width="100%"><SaveBar dirty={draft.dirty} busy={busy} canSave={canSave} onSave={() => void save()} onReset={draft.reset} /></HStack>}>
        {FIELDS.map(([key, placeholder]) => (
          <TextInput key={key} label={c.tracking.fields[key].label} description={c.tracking.fields[key].hint} placeholder={placeholder} value={v[key]} onChange={(value) => draft.patch({ [key]: value })} hasSpellCheck={false} hasClear
            status={validTrackingId(key, v[key]) ? undefined : { type: 'error', message: c.tracking.invalid }} />
        ))}
      </Panel>
    </SettingsSection>
  );
}
