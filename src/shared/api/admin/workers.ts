import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

export type JobState = 'created' | 'retry' | 'active' | 'completed' | 'failed' | 'cancelled';
export interface Queue { name: string; counts: Record<JobState, number>; cron: string | null; lastOkAt: string | null; lastFailedAt: string | null; runnable: boolean }
export interface FailedJob { id: string; name: string; createdAt: string | null; failedAt: string | null; attempts: number; message: string | null }
export interface ActiveJob { id: string; name: string; startedAt: string | null }
export interface WorkerOverview {
  schemaReady: boolean; worker: { alive: boolean; lastSeenAt: string | null }; queues: Queue[];
  outbox: { pending: number; retrying: number; oldestSeconds: number | null; lastError: string | null; lastProcessedAt: string | null };
  syncRuns24h: Record<string, number>; recentFailed: FailedJob[]; active: ActiveJob[];
}

const counts = (c: Record<string, number>): Record<JobState, number> => ({ created: c['created'] ?? 0, retry: c['retry'] ?? 0, active: c['active'] ?? 0, completed: c['completed'] ?? 0, failed: c['failed'] ?? 0, cancelled: c['cancelled'] ?? 0 });

export const toWorkerOverview = (d: Schemas['WorkersResponse']): WorkerOverview => ({
  schemaReady: d.schemaReady,
  worker: { alive: d.worker.alive, lastSeenAt: d.worker.lastSeenAt },
  queues: d.queues.map((q) => ({ name: q.name, counts: counts(q.counts), cron: q.cron, lastOkAt: q.lastOkAt, lastFailedAt: q.lastFailedAt, runnable: q.runnable })),
  outbox: { ...d.outbox },
  syncRuns24h: d.syncRuns24h,
  recentFailed: d.recentFailed.map((j) => ({ id: j.id, name: j.name, createdAt: j.createdAt, failedAt: j.failedAt, attempts: j.attempts, message: j.message })),
  active: d.active.map((j) => ({ id: j.id, name: j.name, startedAt: j.startedAt })),
});

export async function getWorkers(): Promise<WorkerOverview> {
  return toWorkerOverview(unwrap(await adminApi.GET('/api/v1/admin/workers')));
}

export async function runJob(name: string): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/workers/jobs/{name}/actions/run', { params: { path: { name } } }));
}

export async function retryJob(name: string, jobId: string): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/workers/jobs/{name}/{job_id}/actions/retry', { params: { path: { name, job_id: jobId } } }));
}

export async function retryOutbox(): Promise<void> {
  unwrap(await adminApi.POST('/api/v1/admin/workers/outbox/actions/retry'));
}
