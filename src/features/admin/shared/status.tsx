'use client';

import { Badge } from '@astryxdesign/core/Badge';
import type { CodeStatus, GameStatus, SourceHealth } from '@/shared/api/contracts/admin';
import { useAdminI18n } from '../i18n';
import { CODE_TONE, GAME_TONE, HEALTH_TONE, runTone } from '../labels';

export function CodeStatusBadge({ status }: { status: CodeStatus }) {
  const { m } = useAdminI18n();
  return <Badge variant={CODE_TONE[status]} label={m.codeStatus[status]} />;
}
export function GameStatusBadge({ status }: { status: GameStatus }) {
  const { m } = useAdminI18n();
  return <Badge variant={GAME_TONE[status]} label={m.gameStatus[status]} />;
}
export function HealthBadge({ health }: { health: SourceHealth }) {
  const { m } = useAdminI18n();
  return <Badge variant={HEALTH_TONE[health]} label={m.health[health]} />;
}
export function RunBadge({ status }: { status: string }) {
  const { m } = useAdminI18n();
  return <Badge variant={runTone(status)} label={m.run[status] ?? status} />;
}
