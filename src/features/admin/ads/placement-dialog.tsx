'use client';

import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { createPlacement, type NewPlacement } from '@/shared/api/admin/ads';
import { useAction } from '../hooks';
import { PROVIDER } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { SLOTS } from './ad-slots';
import { endsBeforeStart, toSchedule, type ScheduleDraft } from './schedule';
import { ScheduleFields } from './schedule-fields';

const ANY = 'any';

/** New placement. AdSense needs the ad unit id; a sponsor, affiliate or custom card needs a title and an https link. */
export function PlacementDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [slotKey, setSlotKey] = useState(SLOTS[0]!.key);
  const [locale, setLocale] = useState(ANY);
  const [provider, setProvider] = useState<NewPlacement['provider']>('adsense');
  const [slotId, setSlotId] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [enabled, setEnabled] = useState(false);
  const [schedule, setSchedule] = useState<ScheduleDraft>({});
  const { run, busy } = useAction();
  const partnerOnly = !!SLOTS.find((s) => s.key === slotKey)?.partnerOnly;
  function chooseSlot(key: string) {
    setSlotKey(key);
    if (provider === 'adsense' && SLOTS.find((s) => s.key === key)?.partnerOnly) setProvider('sponsored');
  }
  const valid = !endsBeforeStart(schedule) && (provider === 'adsense' ? /^\d{4,30}$/.test(slotId.trim()) : !!title.trim() && /^https:\/\//.test(url.trim()));
  async function submit() {
    const slot = SLOTS.find((s) => s.key === slotKey)!;
    const config = provider === 'adsense' ? { slotId: slotId.trim() } : { title: title.trim(), url: url.trim(), ...(text.trim() && { text: text.trim() }) };
    const body: NewPlacement = { slotKey: slot.key, pageType: slot.page, locale: locale === ANY ? null : (locale as 'vi' | 'en'), provider, config, enabled, ...toSchedule(schedule) };
    if (await run(() => createPlacement(body), 'Đã thêm vị trí.')) onDone();
  }
  return (
    <FormDialog title="Thêm vị trí quảng cáo" subtitle="Mỗi vị trí và ngôn ngữ chỉ có một cấu hình." onClose={onClose} onSubmit={submit} submitLabel="Thêm vị trí" busy={busy} canSubmit={valid}>
      <Wide><Selector label="Vị trí" options={SLOTS.map((s) => ({ value: s.key, label: s.key, description: s.where }))} value={slotKey} onChange={chooseSlot} /></Wide>
      <Selector label="Ngôn ngữ" options={[{ value: ANY, label: 'Mọi ngôn ngữ' }, { value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'English' }]} value={locale} onChange={setLocale} />
      <Selector label="Loại" description={partnerOnly ? 'Vị trí này hiện sau khi bấm nút nên không dùng được AdSense.' : undefined} options={(['adsense', 'sponsored', 'affiliate', 'custom'] as const).filter((p) => !partnerOnly || p !== 'adsense').map((p) => ({ value: p, label: PROVIDER[p]! }))} value={provider} onChange={(v) => setProvider(v as NewPlacement['provider'])} />
      {provider === 'adsense' ? (
        <Wide><TextInput label="Mã đơn vị quảng cáo (data-ad-slot)" description="Dãy số trong mã AdSense của đơn vị quảng cáo." value={slotId} onChange={(v) => setSlotId(v.replace(/\D/g, ''))} placeholder="1234567890" isRequired /></Wide>
      ) : (
        <>
          <TextInput label="Tiêu đề" value={title} onChange={setTitle} isRequired />
          <TextInput label="Đường dẫn" type="url" description="https, mở với rel=sponsored. Không nhận link cờ bạc, cá cược." value={url} onChange={setUrl} placeholder="https://" isRequired />
          <Wide><TextInput label="Mô tả ngắn" value={text} onChange={setText} isOptional /></Wide>
        </>
      )}
      <ScheduleFields value={schedule} onChange={setSchedule} />
      <Wide><CheckboxInput label="Bật ngay" value={enabled} onChange={setEnabled} /></Wide>
    </FormDialog>
  );
}
