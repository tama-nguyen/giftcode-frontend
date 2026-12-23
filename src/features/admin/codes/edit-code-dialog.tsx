'use client';

import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useState } from 'react';
import { getCode, updateCode, type CodeRow } from '@/shared/api/admin/codes';
import type { Schemas } from '@/shared/api/types';
import { useAction, useAdminQuery } from '../hooks';
import { CODE_STATUS, dateTime, num, RELIABILITY } from '../labels';
import { FormDialog, Wide } from '../shared/form-dialog';
import { LoadError } from '../shared/states';
import { CodeFormFields, emptyCodeFields, type CodeFields } from './code-form-fields';
import { editedRewards, endOfDay, rewardsText } from './rewards';

const FEEDBACK: Record<string, string> = { worked: 'dùng được', expired: 'hết hạn', invalid: 'không hợp lệ', already_redeemed: 'đã dùng rồi', region_locked: 'sai khu vực', wrong_reward: 'sai phần thưởng' };

export function EditCodeDialog({ code, onClose, onDone }: { code: CodeRow; onClose: () => void; onDone: () => void }) {
  const { data, error, reload } = useAdminQuery(['code', code.id], () => getCode(code.id));
  const { run, busy } = useAction();
  const [v, setV] = useState<CodeFields>(emptyCodeFields);
  // fill the form once, when the full code has loaded; `loaded` is what was in the form at that moment
  const [loaded, setLoaded] = useState<CodeFields | null>(null);
  if (data && !loaded) {
    const next = { rewards: rewardsText(data.rewards), expires: data.expiresAt?.slice(0, 10) ?? '', region: data.regionScope, requirements: data.minRequirements ?? '', notes: data.adminNotes ?? '' };
    setLoaded(next);
    setV(next);
  }
  async function submit() {
    if (!data || !loaded) return;
    const body: Schemas['UpdateCodeRequest'] = { regionScope: v.region.trim() || 'global', minRequirements: v.requirements.trim() || null, adminNotes: v.notes.trim() || null };
    // sent only when edited: resending would drop the exact hour and re-match the reward items
    if (v.expires !== loaded.expires) body.expiresAt = endOfDay(v.expires);
    if (v.rewards.trim() !== loaded.rewards) body.rewards = editedRewards(v.rewards, data.rewards);
    if (await run(() => updateCode(code.id, body), 'Đã lưu code.')) onDone();
  }
  const reports = data ? Object.entries(data.feedback) : [];
  return (
    <FormDialog title={`Sửa ${code.code}`} subtitle={code.gameName} onClose={onClose} onSubmit={submit} submitLabel="Lưu" busy={busy} canSubmit={!!loaded}>
      {error ? <Wide><LoadError text={error} onRetry={reload} /></Wide> : !data ? <Wide><VStack gap={3} aria-busy="true"><Skeleton height={40} /><Skeleton height={40} index={1} /><Skeleton height={72} index={2} /></VStack></Wide> : (
        <>
          <CodeFormFields v={v} set={(p) => setV((x) => ({ ...x, ...p }))} />
          {reports.length > 0 && <Wide><Text type="supporting" color="secondary">{`Người chơi báo: ${reports.map(([kind, n]) => `${num(n)} ${FEEDBACK[kind] ?? kind}`).join(', ')}.`}</Text></Wide>}
          {data.sources.length > 0 && (
            <Wide>
              <List header={<Heading level={3}>Nguồn đã thấy</Heading>} density="compact" edge="flush" hasDividers>
                {data.sources.map((s) => (
                  <ListItem
                    key={s.id}
                    label={s.sourceName ?? 'Nhập tay'}
                    description={`${dateTime(s.seenAt)}${s.reliability ? `. ${RELIABILITY[s.reliability]}` : ''}`}
                    endContent={s.sourceUrl ? <Link href={s.sourceUrl} target="_blank" rel="noopener noreferrer">Mở link</Link> : undefined}
                  />
                ))}
              </List>
            </Wide>
          )}
          <Wide>
            <List header={<Heading level={3}>Lịch sử trạng thái</Heading>} density="compact" edge="flush" hasDividers>
              {data.history.slice(-6).reverse().map((h) => (
                <ListItem key={h.id} label={CODE_STATUS[h.toStatus].text} description={[h.createdAt && dateTime(h.createdAt), h.reason].filter(Boolean).join('. ')} />
              ))}
            </List>
          </Wide>
        </>
      )}
    </FormDialog>
  );
}
