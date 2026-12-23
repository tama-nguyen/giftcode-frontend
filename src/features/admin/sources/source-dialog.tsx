'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { Selector } from '@astryxdesign/core/Selector';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import { createSource, getSourceHints, updateSource, type SourceRow, type SourceType } from '@/shared/api/admin/sources';
import type { Reliability } from '@/shared/api/contracts/admin';
import { useAction } from '../hooks';
import { RELIABILITY } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { gameName, useGames } from '../shared/game-select';
import { useAdminToast } from '../shared/toast';
import { useMe } from '../shell/admin-shell';
import { MIN_INTERVAL, parseConfig, reliabilityChoices, SOURCE_TYPES } from './source-options';
import { SourceGamesField } from './source-games-field';

const pretty = (config: Record<string, unknown>) => JSON.stringify(config, null, 2);
const sameIds = (a: string[], b: string[]) => [...a].sort().join(',') === [...b].sort().join(',');

/** Create a source, or edit one with its stored config filled in. */
export function SourceDialog({ source, supported, onClose, onDone }: { source?: SourceRow; supported: string[]; onClose: () => void; onDone: () => void }) {
  const { owner } = useMe();
  const { run, busy } = useAction();
  const toast = useAdminToast();
  const { games } = useGames();
  const [type, setType] = useState<SourceType>(source?.type ?? 'public_api');
  const [name, setName] = useState(source?.name ?? '');
  const [reliability, setReliability] = useState<Reliability>(source?.reliability ?? 'community');
  const [interval, setInterval] = useState<number | undefined>(source?.syncIntervalMinutes ?? 60);
  const [config, setConfig] = useState(source ? pretty(source.config) : SOURCE_TYPES[type].example);
  const [enabled, setEnabled] = useState(false);
  const initialGames = source?.games.map((g) => g.id) ?? [];
  const [gameIds, setGameIds] = useState<string[]>(initialGames);
  const choices = reliabilityChoices(owner);
  const current = source?.reliability;
  // what a trusted source reads and which games it feeds decides what is published without review: owner only
  const locked = !owner && (current === 'trusted' || current === 'official');
  async function submit() {
    const text = config.trim();
    const parsed = text ? parseConfig(text) : {};
    if (!parsed) { toast.error('Cấu hình phải là một đối tượng JSON hợp lệ.'); return; }
    const save = async () => {
      if (!source) {
        await createSource({ type, name: name.trim(), reliability, enabled, syncIntervalMinutes: interval ?? MIN_INTERVAL, config: parsed, games: gameIds.map((gameId) => ({ gameId })) });
        return;
      }
      // the games are sent only when the selection changed, with each kept game's stored hint
      const hints = sameIds(gameIds, initialGames) ? null : await getSourceHints(source.id);
      await updateSource(source.id, {
        name: name.trim(),
        syncIntervalMinutes: interval,
        ...(reliability !== current ? { reliability } : {}),
        ...(pretty(parsed) !== pretty(source.config) ? { config: parsed } : {}),
        ...(hints ? { games: gameIds.map((gameId) => ({ gameId, gameHint: hints.get(gameId) ?? null })) } : {}),
      });
    };
    if (await run(save, source ? 'Đã lưu nguồn.' : 'Đã tạo nguồn.')) onDone();
  }
  return (
    <FormDialog title={source ? `Sửa nguồn ${source.name}` : 'Thêm nguồn'} subtitle="Chỉ tải địa chỉ https công khai. Đọc điều khoản và robots.txt của trang trước khi bật." onClose={onClose} onSubmit={submit} submitLabel={source ? 'Lưu nguồn' : 'Tạo nguồn'} busy={busy} canSubmit={name.trim().length >= 2 && (interval ?? 0) >= MIN_INTERVAL} width={760}>
      <Selector label="Loại nguồn" isDisabled={!!source} options={Object.entries(SOURCE_TYPES).map(([k, v]) => ({ value: k, label: `${v.label}${supported.includes(k) ? '' : ' (chưa tự động)'}` }))} value={type} onChange={(t) => { setType(t as SourceType); if (!source) setConfig(SOURCE_TYPES[t as SourceType].example); }} />
      <TextInput label="Tên nguồn" value={name} onChange={setName} isRequired />
      <Selector label="Độ tin cậy" description="Tin cậy và Chính thức được tự đăng code; chỉ owner chọn được." options={(current && !choices.includes(current) ? [current, ...choices] : choices).map((r) => ({ value: r, label: RELIABILITY[r] }))} value={reliability} onChange={(r) => setReliability(r as Reliability)} />
      <NumberInput label="Chu kỳ đồng bộ (phút)" description={`Tối thiểu ${MIN_INTERVAL} phút.`} value={interval} onChange={(v) => setInterval(v ?? undefined)} min={MIN_INTERVAL} max={10080} isIntegerOnly />
      {locked && <Wide><Banner status="warning" title="Nguồn tin cậy được tự đăng code, nên chỉ owner được đổi cấu hình và game của nguồn này." /></Wide>}
      <Wide><div className="font-mono"><TextArea label="Cấu hình (JSON)" description={source ? 'Cấu hình đang dùng của nguồn.' : 'Ví dụ đã điền sẵn theo loại nguồn.'} value={config} onChange={setConfig} rows={6} isDisabled={locked} /></div></Wide>
      <Wide><SourceGamesField games={games.map((g) => ({ id: g.id, name: gameName(g), slug: g.slug }))} value={gameIds} onChange={setGameIds} disabled={locked} /></Wide>
      {!source && <Wide><CheckboxInput label="Bật ngay (chỉ với loại đã có bộ đồng bộ tự động)" value={enabled} onChange={setEnabled} isDisabled={!supported.includes(type)} /></Wide>}
    </FormDialog>
  );
}
