'use client';

import { Badge } from '@astryxdesign/core/Badge';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { dateTime } from '../labels';
import { scheduleState, type Schedule, type ScheduleState } from './schedule';

const STATE: Record<ScheduleState, { label: string; variant: 'success' | 'info' | 'neutral' }> = {
  running: { label: 'Đang chạy', variant: 'success' },
  upcoming: { label: 'Chưa tới lịch', variant: 'info' },
  ended: { label: 'Đã hết', variant: 'neutral' },
};

/** Where an item stands in its schedule, with the dates when it has any. */
export function ScheduleBadge({ startsAt, endsAt }: Schedule) {
  const { label, variant } = STATE[scheduleState({ startsAt, endsAt })];
  return (
    <VStack gap={0.5} hAlign="start">
      <Badge variant={variant} label={label} />
      {startsAt && <Text type="supporting" color="secondary">{`Từ ${dateTime(startsAt)}`}</Text>}
      {endsAt && <Text type="supporting" color="secondary">{`Đến ${dateTime(endsAt)}`}</Text>}
    </VStack>
  );
}
