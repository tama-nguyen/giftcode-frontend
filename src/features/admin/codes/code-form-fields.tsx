'use client';

import { DateInput } from '@astryxdesign/core/DateInput';
import type { ISODateString } from '@astryxdesign/core/utils';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Wide } from '../shared/form-dialog';

export type CodeFields = { rewards: string; expires: string; region: string; requirements: string; notes: string };
export const emptyCodeFields: CodeFields = { rewards: '', expires: '', region: '', requirements: '', notes: '' };

/** The fields a new code and an existing one share, controlled by the dialog. */
export function CodeFormFields({ v, set }: { v: CodeFields; set: (patch: Partial<CodeFields>) => void }) {
  return (
    <>
      <Wide><TextInput label="Phần thưởng" description="Cách nhau bằng dấu phẩy, ví dụ: Primogems x60, Mora x10000" value={v.rewards} onChange={(rewards) => set({ rewards })} /></Wide>
      <DateInput label="Hết hạn ngày" description="Để trống nếu chưa biết." value={(v.expires || undefined) as ISODateString | undefined} onChange={(d) => set({ expires: d ?? '' })} />
      <TextInput label="Khu vực" description="global là mọi khu vực." value={v.region} onChange={(region) => set({ region })} placeholder="global" />
      <Wide><TextInput label="Yêu cầu trong game" value={v.requirements} onChange={(requirements) => set({ requirements })} placeholder="Ví dụ: đạt cấp 10" isOptional /></Wide>
      <Wide><TextArea label="Ghi chú nội bộ" description="Chỉ hiện trong trang quản trị." value={v.notes} onChange={(notes) => set({ notes })} rows={2} maxLength={1000} isOptional /></Wide>
    </>
  );
}
