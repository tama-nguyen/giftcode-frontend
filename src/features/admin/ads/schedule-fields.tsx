'use client';

import { DateTimeInput } from '@astryxdesign/core/DateTimeInput';
import { endsBeforeStart, type ScheduleDraft } from './schedule';

/** Optional start and end of a paid slot, in the admin's local time. */
export function ScheduleFields({ value, onChange }: { value: ScheduleDraft; onChange: (value: ScheduleDraft) => void }) {
  return (
    <>
      <DateTimeInput label="Bắt đầu" description="Bỏ trống để chạy ngay." value={value.start} onChange={(start) => onChange({ ...value, start })} hourFormat="24h" hasClear isOptional />
      <DateTimeInput label="Kết thúc" description="Bỏ trống để không hết hạn." value={value.end} onChange={(end) => onChange({ ...value, end })} hourFormat="24h" hasClear isOptional status={endsBeforeStart(value) ? { type: 'error', message: 'Kết thúc phải sau bắt đầu.' } : undefined} />
    </>
  );
}
