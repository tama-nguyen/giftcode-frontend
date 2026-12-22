'use client';

import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Selector } from '@astryxdesign/core/Selector';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState } from 'react';
import type { ImportResult } from '@/shared/api/contracts/admin';
import { ClipboardList, Eye, Upload } from '@/ui/icons/lucide';
import { PageHeader } from '@/ui/page-header';
import { Panel } from '@/ui/panel';
import { admin } from '@/shared/api/admin/client';
import { START_STATUSES } from '../codes/rewards';
import { GameLinks } from '../games/game-links';
import { useAction } from '../hooks';
import { CODE_STATUS } from '../labels';
import { GameSelect, useGames } from '../shared/game-select';
import { useAdminToast } from '../shared/toast';
import { ImportResults } from './import-results';

const EXAMPLE = 'SPRING2027 | Primogems x60, Mora x10000 | 2027-03-01\nWELCOMEBACK | Gems x100\nJPONLY50 | Coins x50 | | jp';

/** Paste many codes, preview duplicates and bad lines, then save them all in one go. */
export function ImportPage() {
  const { games } = useGames();
  const [gameId, setGameId] = useState('');
  const [text, setText] = useState('');
  const [status, setStatus] = useState('ANNOUNCED');
  const [sourceUrl, setSourceUrl] = useState('');
  const [result, setResult] = useState<{ committed: boolean; results: ImportResult[] } | null>(null);
  const { run, busy } = useAction();
  const toast = useAdminToast();
  const lines = text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length;

  async function send(commit: boolean) {
    await run(async () => {
      const r = await admin<{ committed: boolean; results: ImportResult[]; error?: string }>('/giftcodes/quick-import', { method: 'POST', body: { gameId, text, commit, status, sourceUrl: sourceUrl.trim() || undefined } });
      if (r.error) { toast.error('Không tìm thấy game.'); return; }
      setResult(r);
      if (commit) { const n = r.results.filter((x) => x.state === 'created').length; toast.success(n ? `Đã thêm ${n} code.` : 'Không có code mới nào để thêm.'); }
    });
  }
  const change = (fn: () => void) => { fn(); setResult(null); };

  return (
    <>
      <PageHeader title="Nhập nhanh" description="Dán nhiều code một lần, xem trước code trùng và dòng lỗi, rồi lưu một lần." />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel id="import-form" title="Danh sách code" subtitle={<>Mỗi dòng một code: <code className="rounded bg-surface-sunken px-1 text-meta">CODE | phần thưởng | hạn | khu vực</code>. Chỉ code là bắt buộc. Dòng bắt đầu bằng # bị bỏ qua.</>}>
            <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
              <GameSelect games={games} value={gameId} onChange={(v) => change(() => setGameId(v))} />
              <Selector label="Trạng thái khi lưu" options={START_STATUSES.map((s) => ({ value: s, label: CODE_STATUS[s].text }))} value={status} onChange={(v) => change(() => setStatus(v))} />
              <div className="sm:col-span-2"><TextInput label="Link nguồn" type="url" description="Bài đăng chứa các code này (không bắt buộc)." placeholder="https://" value={sourceUrl} onChange={setSourceUrl} isOptional /></div>
              <div className="font-mono sm:col-span-2"><TextArea label="Các code" description={`${lines} dòng, tối đa 200.`} value={text} onChange={(v) => change(() => setText(v))} rows={10} placeholder={`# Ví dụ:\n${EXAMPLE}`} maxLength={20000} /></div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3">
              <Button label="Xem trước" icon={<Eye className="size-4" aria-hidden />} isDisabled={!gameId || !lines || busy} onClick={() => send(false)} />
              <Button label="Lưu tất cả" variant="primary" icon={<Upload className="size-4" aria-hidden />} isDisabled={!gameId || !lines || busy} isLoading={busy && !!result} onClick={() => send(true)} />
            </div>
          </Panel>
          <section aria-label="Kết quả" className="min-w-0 overflow-hidden rounded-card border border-border bg-surface">
            {result ? <ImportResults {...result} /> : <div className="py-8"><EmptyState icon={<ClipboardList />} title="Chưa xem trước" description="Bấm Xem trước để biết code nào mới, code nào đã có và dòng nào sai." isCompact /></div>}
          </section>
        </div>
        <Panel id="import-links" className="xl:sticky xl:top-20" title="Nơi lấy code" subtitle="Mở trang nguồn của game này để chép code.">
          {gameId ? <GameLinks key={gameId} gameId={gameId} compact /> : <p className="px-5 pb-5 text-body text-fg-muted">Chọn game trước.</p>}
        </Panel>
      </div>
    </>
  );
}
