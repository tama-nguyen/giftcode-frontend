'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { GameItem, Reliability, SourceItem } from '@/shared/api/contracts/admin';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import { RELIABILITY } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { useAdminToast } from '../shared/toast';
import { useMe } from '../shell/admin-shell';
import { MIN_INTERVAL, parseConfig, reliabilityChoices, SOURCE_TYPES } from './source-options';
import { SourceGamesField } from './source-games-field';

/** Create a source, or edit one. The API does not send the stored config back, so editing replaces it only when the box is filled. */
export function SourceDialog({ source, games, supported, onClose, onDone }: { source?: SourceItem; games: GameItem[]; supported: string[]; onClose: () => void; onDone: () => void }) {
  const { owner } = useMe();
  const { run, busy } = useAction();
  const toast = useAdminToast();
  const [type, setType] = useState(source?.type ?? 'public_api');
  const [name, setName] = useState(source?.name ?? '');
  const [reliability, setReliability] = useState<Reliability>(source?.reliability ?? 'community');
  const [interval, setInterval] = useState<number | undefined>(source?.sync_interval_minutes ?? 60);
  const [config, setConfig] = useState(source ? '' : SOURCE_TYPES[type]?.example ?? '{}');
  const [enabled, setEnabled] = useState(false);
  const [gameIds, setGameIds] = useState<string[]>(source?.game_ids.map(String) ?? []);
  const choices = reliabilityChoices(owner);
  const current = source?.reliability;
  // what a trusted source reads and which games it feeds decides what is published without review: owner only
  const locked = !owner && (current === 'trusted' || current === 'official');
  const initialGames = (source?.game_ids.map(String) ?? []).sort().join(',');
  async function submit() {
    const text = config.trim();
    const parsed = text ? parseConfig(text) : undefined;
    if (text && !parsed) { toast.error('Cấu hình phải là một đối tượng JSON hợp lệ.'); return; }
    const body: Record<string, unknown> = { name: name.trim(), syncIntervalMinutes: interval };
    // games are sent only when the selection changed: the list does not carry game hints, so resending would drop them
    if (!source || [...gameIds].sort().join(',') !== initialGames) body['games'] = gameIds.map((gameId) => ({ gameId }));
    if (!source || reliability !== current) body['reliability'] = reliability;
    if (parsed) body['config'] = parsed;
    if (!source) Object.assign(body, { type, enabled, config: parsed ?? {} });
    if (await run(() => (source ? admin(`/sources/${source.id}`, { method: 'PATCH', body }) : admin('/sources', { method: 'POST', body })), source ? 'Đã lưu nguồn.' : 'Đã tạo nguồn.')) onDone();
  }
  return (
    <FormDialog title={source ? `Sửa nguồn ${source.name}` : 'Thêm nguồn'} subtitle="Chỉ tải địa chỉ https công khai. Đọc điều khoản và robots.txt của trang trước khi bật." onClose={onClose} onSubmit={submit} submitLabel={source ? 'Lưu nguồn' : 'Tạo nguồn'} busy={busy} canSubmit={name.trim().length >= 2 && (interval ?? 0) >= MIN_INTERVAL} width={760}>
      <Selector label="Loại nguồn" isDisabled={!!source} options={Object.entries(SOURCE_TYPES).map(([k, v]) => ({ value: k, label: `${v.label}${supported.includes(k) ? '' : ' (chưa tự động)'}` }))} value={type} onChange={(t) => { setType(t); if (!source) setConfig(SOURCE_TYPES[t]?.example ?? '{}'); }} />
      <TextInput label="Tên nguồn" value={name} onChange={setName} isRequired />
      <Selector label="Độ tin cậy" description="Tin cậy và Chính thức được tự đăng code; chỉ owner chọn được." options={(current && !choices.includes(current) ? [current, ...choices] : choices).map((r) => ({ value: r, label: RELIABILITY[r] }))} value={reliability} onChange={(r) => setReliability(r as Reliability)} />
      <NumberInput label="Chu kỳ đồng bộ (phút)" description={`Tối thiểu ${MIN_INTERVAL} phút.`} value={interval} onChange={(v) => setInterval(v ?? undefined)} min={MIN_INTERVAL} max={10080} isIntegerOnly />
      {locked && <Wide><Banner status="warning" title="Nguồn tin cậy được tự đăng code, nên chỉ owner được đổi cấu hình và game của nguồn này." /></Wide>}
      <Wide><div className="font-mono"><TextArea label="Cấu hình (JSON)" description={source ? 'Để trống để giữ cấu hình hiện tại.' : 'Ví dụ đã điền sẵn theo loại nguồn.'} value={config} onChange={setConfig} rows={6} isDisabled={locked} placeholder={source ? SOURCE_TYPES[type]?.example : undefined} /></div></Wide>
      <Wide><SourceGamesField games={games} value={gameIds} onChange={setGameIds} disabled={locked} /></Wide>
      {!source && <Wide><CheckboxInput label="Bật ngay (chỉ với loại đã có bộ đồng bộ tự động)" value={enabled} onChange={setEnabled} isDisabled={!supported.includes(type)} /></Wide>}
    </FormDialog>
  );
}
