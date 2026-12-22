'use client';

import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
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
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <VStack gap={6} className="min-w-0">
          <Panel
            id="import-form"
            title="Danh sách code"
            subtitle={<>Mỗi dòng một code: <Text type="code">CODE | phần thưởng | hạn | khu vực</Text>. Chỉ code là bắt buộc; dòng bắt đầu bằng # bị bỏ qua.</>}
            footer={<>
              <Text type="supporting" color="secondary" hasTabularNumbers>{lines} dòng, tối đa 200</Text>
              <HStack gap={2}>
                <Button label="Xem trước" icon={<Icon icon={Eye} />} isDisabled={!gameId || !lines || busy} onClick={() => send(false)} />
                <Button label="Lưu tất cả" variant="primary" icon={<Icon icon={Upload} />} isDisabled={!gameId || !lines || busy} isLoading={busy && !!result} onClick={() => send(true)} />
              </HStack>
            </>}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <GameSelect games={games} value={gameId} onChange={(v) => change(() => setGameId(v))} />
              <Selector label="Trạng thái khi lưu" options={START_STATUSES.map((s) => ({ value: s, label: CODE_STATUS[s].text }))} value={status} onChange={(v) => change(() => setStatus(v))} />
              <div className="sm:col-span-2"><TextInput label="Link nguồn" type="url" description="Bài đăng chứa các code này." placeholder="https://" value={sourceUrl} onChange={setSourceUrl} isOptional /></div>
              <div className="sm:col-span-2"><TextArea label="Các code" value={text} onChange={(v) => change(() => setText(v))} rows={10} placeholder={`# Ví dụ:\n${EXAMPLE}`} maxLength={20000} /></div>
            </div>
          </Panel>
          <Panel id="import-results" flush title="Kết quả" subtitle="Code mới, code đã có và dòng lỗi.">
            {result ? <ImportResults {...result} /> : <VStack paddingBlock={8}><EmptyState icon={<ClipboardList />} title="Chưa xem trước" description="Bấm Xem trước để biết code nào mới, code nào đã có và dòng nào sai." isCompact /></VStack>}
          </Panel>
        </VStack>
        <Panel id="import-links" flush className="xl:sticky xl:top-20" title="Nơi lấy code" subtitle="Mở trang nguồn của game này để chép code.">
          {gameId ? <GameLinks key={gameId} gameId={gameId} compact /> : <VStack padding={5}><Text color="secondary">Chọn game trước.</Text></VStack>}
        </Panel>
      </div>
    </>
  );
}
