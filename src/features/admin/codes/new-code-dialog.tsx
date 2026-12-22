'use client';

import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { CodeStatus, GameItem } from '@/shared/api/contracts/admin';
import { admin } from '@/shared/api/admin/client';
import { useAction } from '../hooks';
import { CODE_STATUS } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { GameSelect } from '../shared/game-select';
import { CodeFormFields, emptyCodeFields, type CodeFields } from './code-form-fields';
import { endOfDay, parseRewards, START_STATUSES } from './rewards';

export function NewCodeDialog({ games, onClose, onDone }: { games: GameItem[]; onClose: () => void; onDone: () => void }) {
  const [gameId, setGameId] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<CodeStatus>('ANNOUNCED');
  const [sourceUrl, setSourceUrl] = useState('');
  const [v, setV] = useState<CodeFields>(emptyCodeFields);
  const { run, busy } = useAction();
  async function submit() {
    const body = {
      gameId, code: code.trim(), status, regionScope: v.region.trim() || 'global', expiresAt: endOfDay(v.expires), rewards: parseRewards(v.rewards),
      minRequirements: v.requirements.trim() || null, adminNotes: v.notes.trim() || null, sourceUrl: sourceUrl.trim() || undefined,
    };
    if (await run(() => admin('/giftcodes', { method: 'POST', body }), 'Đã thêm code.')) onDone();
  }
  return (
    <FormDialog title="Thêm code" onClose={onClose} onSubmit={submit} submitLabel="Thêm code" busy={busy} canSubmit={!!gameId && code.trim().length >= 3}>
      <GameSelect games={games} value={gameId} onChange={setGameId} />
      <Selector label="Trạng thái ban đầu" options={START_STATUSES.map((s) => ({ value: s, label: CODE_STATUS[s].text }))} value={status} onChange={(s) => setStatus(s as CodeStatus)} />
      <Wide><TextInput label="Code" value={code} onChange={setCode} isRequired autoComplete="off" hasSpellCheck={false} /></Wide>
      <CodeFormFields v={v} set={(p) => setV((x) => ({ ...x, ...p }))} />
      <Wide><TextInput label="Link nguồn" type="url" description="Bài đăng hoặc trang có code này." value={sourceUrl} onChange={setSourceUrl} placeholder="https://" isOptional /></Wide>
    </FormDialog>
  );
}
