'use client';

import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { extractCodes, resolveAlert, type Extraction } from '@/shared/api/admin/channels';
import { quickImport } from '@/shared/api/admin/imports';
import type { GameItem } from '@/shared/api/contracts/admin';
import { useAction } from '../hooks';
import { dateShort, num } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { GameSelect } from '../shared/game-select';

type Props = { games: GameItem[]; gameId?: string; alertId?: string; onClose: () => void; onDone: () => void };

const line = (code: string, expiresAt: string | null) => (expiresAt ? `${code} | | ${expiresAt.slice(0, 10)}` : code);

/**
 * Paste a post, read it into codes, tick the new ones, publish. Nothing is saved until "Đăng".
 * Opened from a board row the game is set; otherwise the guess from the post is shown to confirm.
 */
export function PasteCodesDialog({ games, gameId: fixedGame, alertId, onClose, onDone }: Props) {
  const [text, setText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [gameId, setGameId] = useState(fixedGame ?? '');
  const [found, setFound] = useState<Extraction | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const { run, busy } = useAction();

  async function read() {
    await run(async () => {
      const result = await extractCodes(text, gameId || null);
      setFound(result);
      if (!gameId && result.game) setGameId(result.game.id);
      setPicked(new Set(result.candidates.filter((c) => !c.exists).map((c) => c.code)));
    });
  }

  async function publish() {
    const chosen = found?.candidates.filter((c) => picked.has(c.code)) ?? [];
    const ok = await run(async () => {
      await quickImport({ gameId, text: chosen.map((c) => line(c.code, c.expiresAt)).join('\n'), status: 'announced', sourceUrl, commit: true });
      if (alertId) await resolveAlert(alertId, 'done');
    }, `Đã đăng ${num(chosen.length)} code.`);
    if (ok) onDone();
  }

  const toggle = (code: string, on: boolean) => setPicked((s) => { const next = new Set(s); if (on) next.add(code); else next.delete(code); return next; });
  const guessed = found?.game && !fixedGame ? `Đoán từ bài: ${found.game.name ?? found.game.slug}${found.game.confidence !== null && found.game.confidence < 1 ? ' (theo tên khác, kiểm tra lại)' : ''}` : undefined;

  if (!found) {
    return (
      <FormDialog title="Dán code" subtitle="Copy bài đăng ở kênh chính thức rồi dán vào đây. Chưa có gì được lưu." onClose={onClose} onSubmit={read} submitLabel="Tách code" busy={busy} canSubmit={text.trim().length > 0}>
        <Wide><TextArea label="Nội dung bài đăng" value={text} onChange={setText} rows={8} maxLength={20000} placeholder="Ví dụ: Redeem code GENSHINGIFT for 60 Primogems…" /></Wide>
        <GameSelect games={games} value={gameId} onChange={setGameId} anyLabel="Tự đoán từ bài" />
        <TextInput label="Link bài" type="url" description="Lưu làm bằng chứng cho code." value={sourceUrl} onChange={setSourceUrl} placeholder="https://" isOptional />
      </FormDialog>
    );
  }
  const fresh = found.candidates.filter((c) => picked.has(c.code)).length;
  return (
    <FormDialog title="Chọn code để đăng" subtitle="Code đã có bị bỏ qua. Bỏ chọn những thứ không phải code." onClose={onClose} onSubmit={publish} submitLabel={`Đăng ${num(fresh)} code`} busy={busy} canSubmit={fresh > 0 && !!gameId}>
      <Wide><GameSelect games={games} value={gameId} onChange={setGameId} anyLabel="Chọn game" /></Wide>
      {guessed && <Wide><Text type="supporting" color="secondary">{guessed}</Text></Wide>}
      <Wide>
        {found.candidates.length ? (
          <VStack gap={2}>
            {found.candidates.map((c) => (
              <CheckboxInput
                key={c.code}
                label={c.code}
                description={c.exists ? 'Đã có trong hệ thống' : [c.rewards, c.expiresAt && `hết hạn ${dateShort(c.expiresAt)}`].filter(Boolean).join(' · ') || undefined}
                value={picked.has(c.code)}
                isDisabled={c.exists}
                onChange={(on) => toggle(c.code, on)}
              />
            ))}
          </VStack>
        ) : <Text color="secondary">Không tìm thấy code nào trong bài. Thử dán cả đoạn có chữ &quot;code&quot;, hoặc chọn đúng game.</Text>}
      </Wide>
    </FormDialog>
  );
}
