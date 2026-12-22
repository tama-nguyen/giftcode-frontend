import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import type { WorkerOverview } from '@/shared/api/contracts/admin';
import { RotateCcw } from '@/ui/icons/lucide';
import { When } from '../shared/when';

/** Last failed jobs with the error message; the owner can put one back in the queue. */
export function FailedJobs({ jobs, owner, busy, onRetry }: { jobs: WorkerOverview['recentFailed']; owner: boolean; busy: boolean; onRetry: (name: string, id: string) => void }) {
  if (!jobs.length) return <VStack padding={5}><Text color="secondary">Không có tác vụ lỗi gần đây.</Text></VStack>;
  return (
    <List density="compact" hasDividers>
      {jobs.map((j) => (
        <ListItem
          key={j.id}
          align="start"
          label={<Text type="code" weight="semibold">{j.name}</Text>}
          description={<VStack gap={0.5}><Text type="supporting" color="secondary"><When iso={j.failedAt} /> · thử {j.retryCount} lần</Text>{j.message && <Text type="supporting" color="secondary">{j.message}</Text>}</VStack>}
          endContent={owner ? <Button label="Chạy lại" size="sm" icon={<Icon icon={RotateCcw} />} isDisabled={busy} onClick={() => onRetry(j.name, j.id)} /> : undefined}
        />
      ))}
    </List>
  );
}
