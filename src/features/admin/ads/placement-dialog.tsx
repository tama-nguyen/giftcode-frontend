'use client';

import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { createPlacement, updatePlacement, type NewPlacement } from '@/shared/api/admin/ads';
import type { Placement } from '@/shared/api/contracts/admin';
import { useAction } from '../hooks';
import { PAGE_TYPE, PROVIDER } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { slotOf, type Slot } from './ad-slots';
import { endsBeforeStart, toDraft, toSchedule, type ScheduleDraft } from './schedule';
import { ScheduleFields } from './schedule-fields';

const ANY = 'any';
type Provider = NonNullable<NewPlacement['provider']>;
type Props = { onClose: () => void; onDone: () => void } & ({ slot: Slot; banner?: undefined } | { banner: Placement; slot?: undefined });

/** A new banner for a slot, or the content of an existing one. AdSense needs the ad unit id; a sponsor, affiliate or custom card needs a title and an https link. */
export function PlacementDialog({ slot, banner, onClose, onDone }: Props) {
  const place = slot ?? slotOf(banner.slotKey);
  const saved = (key: string) => { const v = banner?.config[key]; return typeof v === 'string' ? v : ''; };
  const [locale, setLocale] = useState(banner?.locale ?? ANY);
  const [provider, setProvider] = useState<Provider>((banner?.provider as Provider | undefined) ?? (place?.partnerOnly ? 'sponsored' : 'adsense'));
  const [slotId, setSlotId] = useState(saved('slotId'));
  const [title, setTitle] = useState(saved('title'));
  const [url, setUrl] = useState(saved('url'));
  const [text, setText] = useState(saved('text'));
  const [enabled, setEnabled] = useState(banner?.enabled ?? false);
  const [schedule, setSchedule] = useState<ScheduleDraft>(() => toDraft(banner));
  const { run, busy } = useAction();
  const valid = !endsBeforeStart(schedule) && (provider === 'adsense' ? /^\d{4,30}$/.test(slotId.trim()) : !!title.trim() && /^https:\/\//.test(url.trim()));
  async function submit() {
    const config = provider === 'adsense' ? { slotId: slotId.trim() } : { title: title.trim(), url: url.trim(), ...(text.trim() && { text: text.trim() }) };
    const body = { locale: locale === ANY ? null : (locale as 'vi' | 'en'), provider, config, enabled, startsAt: null, endsAt: null, ...toSchedule(schedule) };
    const write = () => (slot ? createPlacement({ slotKey: slot.key, pageType: slot.page, ...body }) : updatePlacement(banner.id, body));
    if (await run(write, slot ? 'Đã thêm banner.' : 'Đã lưu banner.')) onDone();
  }
  return (
    <FormDialog title={slot ? 'Thêm banner' : 'Sửa banner'} subtitle={place ? `${PAGE_TYPE[place.page]}: ${place.name}. Mỗi ô có một banner cho mỗi ngôn ngữ.` : undefined} onClose={onClose} onSubmit={submit} submitLabel={slot ? 'Thêm banner' : 'Lưu banner'} busy={busy} canSubmit={valid}>
      <Selector label="Ngôn ngữ" options={[{ value: ANY, label: 'Mọi ngôn ngữ' }, { value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'English' }]} value={locale} onChange={setLocale} />
      <Selector label="Loại" description={place?.partnerOnly ? 'Ô này hiện sau khi bấm nút nên không dùng được AdSense.' : undefined} options={(['adsense', 'sponsored', 'affiliate', 'custom'] as const).filter((p) => !place?.partnerOnly || p !== 'adsense').map((p) => ({ value: p, label: PROVIDER[p]! }))} value={provider} onChange={(v) => setProvider(v as Provider)} />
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
      <Wide><CheckboxInput label={slot ? 'Bật ngay' : 'Đang bật'} value={enabled} onChange={setEnabled} /></Wide>
    </FormDialog>
  );
}
