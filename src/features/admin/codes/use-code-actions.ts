'use client';

import { approveCode, bulkSetStatus, deleteCodes, rejectCode, setCodeStatus, type BulkResult } from '@/shared/api/admin/codes';
import type { CodeStatus } from '@/shared/api/types';
import { transitionText } from '../errors';
import { useAction } from '../hooks';
import { CODE_STATUS } from '../labels';
import { useConfirm } from '../shared/confirm';
import { refreshReviewCount } from '../shared/review-signal';
import { useAdminToast } from '../shared/toast';

export type CodeTarget = { id: string; code: string };
const REASON = { label: 'Lý do', initial: 'Đã kiểm tra thủ công' };

/** Status changes always ask for a reason; deletes always ask first. */
export function useCodeActions(onDone: () => void) {
  const confirm = useConfirm();
  const toast = useAdminToast();
  const { run, busy } = useAction();
  /** A write went through: the sidebar count and the calling screen are now stale. */
  const changed = () => { refreshReviewCount(); onDone(); };

  async function approve(code: CodeTarget, verified = false) {
    const answer = await confirm({ title: verified ? `Duyệt và xác minh ${code.code}` : `Đăng ${code.code}`, confirm: 'Duyệt', reason: REASON });
    if (answer.ok && (await run(() => approveCode(code.id, { verified, reason: answer.reason }), `Đã chuyển sang "${CODE_STATUS[verified ? 'active' : 'announced'].text}".`))) changed();
  }

  async function reject(code: CodeTarget) {
    const answer = await confirm({ title: `Từ chối ${code.code}`, confirm: 'Từ chối', danger: true, reason: REASON });
    if (answer.ok && (await run(() => rejectCode(code.id, answer.reason), `Đã chuyển sang "${CODE_STATUS.rejected.text}".`))) changed();
  }

  async function setStatus(codes: CodeTarget[], to: CodeStatus) {
    const name = CODE_STATUS[to].text;
    const one = codes.length === 1 ? codes[0] : undefined;
    const answer = await confirm({ title: one ? `Chuyển ${one.code} sang "${name}"` : `Chuyển ${codes.length} code sang "${name}"`, confirm: 'Chuyển trạng thái', danger: to === 'rejected' || to === 'invalid', reason: REASON });
    if (!answer.ok) return;
    if (one) {
      if (await run(() => setCodeStatus(one.id, to, answer.reason), `Đã chuyển sang "${name}".`)) changed();
      return;
    }
    let results: BulkResult[] = [];
    if (!(await run(async () => { results = await bulkSetStatus(codes.map((c) => c.id), to, answer.reason); }))) return;
    const failed = results.filter((r) => !r.ok);
    if (results.length > failed.length) toast.success(`Đã chuyển ${results.length - failed.length} code sang "${name}".`);
    if (failed.length) toast.error(`${failed.length} code không đổi. ${transitionText(failed[0]!.errorCode)}`);
    changed();
  }

  async function remove(codes: CodeTarget[]) {
    const answer = await confirm({ title: codes.length === 1 ? `Xóa code ${codes[0]!.code}?` : `Xóa ${codes.length} code?`, body: 'Code sẽ biến mất khỏi trang web và danh sách này.', confirm: 'Xóa', danger: true });
    if (answer.ok && (await run(() => deleteCodes(codes.map((c) => c.id)), codes.length === 1 ? 'Đã xóa code.' : `Đã xóa ${codes.length} code.`))) changed();
  }

  return { approve, reject, setStatus, remove, busy };
}
