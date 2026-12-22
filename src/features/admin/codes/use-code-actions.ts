'use client';

import { useConfirm } from '../shared/confirm';
import { useAdminToast } from '../shared/toast';
import { admin } from '@/shared/api/admin/client';
import { transitionText } from '../errors';
import { useAction } from '../hooks';
import { CODE_STATUS } from '../labels';
import type { BulkResult, CodeStatus } from '@/shared/api/contracts/admin';

/** Status changes always ask for a reason; deletes always ask first. One code or many go through the same two functions. */
export function useCodeActions(onDone: () => void) {
  const confirm = useConfirm();
  const toast = useAdminToast();
  const { run, busy } = useAction();

  async function setStatus(codes: { id: string; code_raw: string }[], to: CodeStatus) {
    const name = CODE_STATUS[to].text;
    const one = codes.length === 1 ? codes[0] : undefined;
    const answer = await confirm({ title: one ? `Chuyển ${one.code_raw} sang "${name}"` : `Chuyển ${codes.length} code sang "${name}"`, confirm: 'Chuyển trạng thái', danger: to === 'REJECTED' || to === 'INVALID', reason: { label: 'Lý do', initial: 'Đã kiểm tra thủ công' } });
    if (!answer.ok) return;
    if (one) {
      if (await run(() => admin(`/giftcodes/${one.id}/status`, { method: 'POST', body: { to, reason: answer.reason } }), `Đã chuyển sang "${name}".`)) onDone();
      return;
    }
    let results: BulkResult[] = [];
    if (!(await run(async () => { results = await admin<BulkResult[]>('/giftcodes/bulk-status', { method: 'POST', body: { ids: codes.map((c) => c.id), to, reason: answer.reason } }); }))) return;
    const failed = results.filter((r) => !r.ok);
    if (results.length > failed.length) toast.success(`Đã chuyển ${results.length - failed.length} code sang "${name}".`);
    if (failed.length) toast.error(`${failed.length} code không đổi. ${transitionText(failed[0]!.error)}`);
    onDone();
  }

  async function remove(codes: { id: string; code_raw: string }[]) {
    const answer = await confirm({ title: codes.length === 1 ? `Xóa code ${codes[0]!.code_raw}?` : `Xóa ${codes.length} code?`, body: 'Code sẽ biến mất khỏi trang web và danh sách này.', confirm: 'Xóa', danger: true });
    if (answer.ok && (await run(() => admin('/giftcodes/delete', { method: 'POST', body: { ids: codes.map((c) => c.id) } }), codes.length === 1 ? 'Đã xóa code.' : `Đã xóa ${codes.length} code.`))) onDone();
  }

  return { setStatus, remove, busy };
}
