import { Badge, type BadgeVariant } from '@astryxdesign/core/Badge';
import type { Messages } from '@/lib/i18n';

const TONE: Record<string, BadgeVariant> = { ACTIVE: 'success', ANNOUNCED: 'info', UNKNOWN: 'warning', EXPIRED: 'neutral' };

export function StatusBadge({ status, m }: { status: string; m: Messages }) {
  return <Badge variant={TONE[status] ?? 'neutral'} label={m[`status_${status}` as keyof Messages] ?? status} />;
}
