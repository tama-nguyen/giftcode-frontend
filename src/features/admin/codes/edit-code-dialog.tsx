'use client';

import { Skeleton } from '@astryxdesign/core/Skeleton';
import { useState } from 'react';
import type { CodeDetail, CodeItem } from '@/shared/api/contracts/admin';
import { admin } from '@/shared/api/admin/client';
import { useAction, useAdmin } from '../hooks';
import { CODE_STATUS, dateTime } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { LoadError } from '../shared/states';
import { CodeFormFields, emptyCodeFields, type CodeFields } from './code-form-fields';
import { endOfDay, parseRewards } from './rewards';

export function EditCodeDialog({ code, onClose, onDone }: { code: CodeItem; onClose: () => void; onDone: () => void }) {
  const { data, error, reload } = useAdmin<CodeDetail>(`/giftcodes/${code.id}`);
  const { run, busy } = useAction();
  const expires = code.expires_at?.slice(0, 10) ?? '';
  const [v, setV] = useState<CodeFields>(emptyCodeFields);
  // fill the form once, when the full code has loaded
  const [filled, setFilled] = useState(false);
  if (data && !filled) {
    setFilled(true);
    setV({ rewards: code.rewards ?? '', expires, region: data.region_scope, requirements: data.min_requirements ?? '', notes: data.admin_notes ?? '' });
  }
  async function submit() {
    const body: Record<string, unknown> = { regionScope: v.region.trim() || 'global', minRequirements: v.requirements.trim() || null, adminNotes: v.notes.trim() || null };
    // sent only when edited: resending would drop the exact hour and the reward translations
    if (v.expires !== expires) body['expiresAt'] = endOfDay(v.expires);
    if (v.rewards.trim() !== (code.rewards ?? '')) body['rewards'] = parseRewards(v.rewards);
    if (await run(() => admin(`/giftcodes/${code.id}`, { method: 'PATCH', body }), 'Đã lưu code.')) onDone();
  }
  return (
    <FormDialog title={`Sửa ${code.code_raw}`} subtitle={code.game_slug} onClose={onClose} onSubmit={submit} submitLabel="Lưu" busy={busy} canSubmit={!!data}>
      {error ? <Wide><LoadError text={error} onRetry={reload} /></Wide> : !data ? <Wide><div className="flex flex-col gap-3" aria-busy="true"><Skeleton height={40} /><Skeleton height={40} index={1} /><Skeleton height={72} index={2} /></div></Wide> : (
        <>
          <CodeFormFields v={v} set={(p) => setV((x) => ({ ...x, ...p }))} />
          <Wide>
            <section aria-labelledby="history">
              <h3 id="history" className="text-body font-semibold">Lịch sử trạng thái</h3>
              <ol className="mt-2 flex flex-col gap-1.5 border-l border-border pl-4 text-small">
                {data.history.slice(-6).reverse().map((h) => <li key={h.id}><span className="font-medium">{CODE_STATUS[h.to_status]?.text ?? h.to_status}</span> <span className="text-fg-muted">{dateTime(h.created_at)}{h.reason ? `. ${h.reason}` : ''}</span></li>)}
              </ol>
            </section>
          </Wide>
        </>
      )}
    </FormDialog>
  );
}
