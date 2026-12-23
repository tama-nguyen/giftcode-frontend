import type { CodeStatus, Page, Schemas } from '../types';
import { adminApi, unwrap } from './http';

/** One code as the admin screens show it. API shapes stop here. */
export interface CodeRow {
  id: string; gameId: string; gameSlug: string; gameName: string; code: string; status: CodeStatus;
  regionScope: string; platformScope: string; serverScope: string; minRequirements: string | null; adminNotes: string | null;
  expiresAt: string | null; discoveredAt: string | null; publishedAt: string | null; lastVerifiedAt: string | null;
  confidenceScore: number; needsReview: boolean; rewards: CodeReward[]; sourceCount: number;
}
export interface CodeReward { id: string; itemName: string; quantity: number | null; descriptions: Record<string, string> }
export interface CodeDetailView extends CodeRow {
  sources: { id: string; sourceName: string | null; sourceUrl: string | null; reliability: Schemas['SightingResponse']['reliability']; seenAt: string }[];
  history: { id: string; fromStatus: CodeStatus | null; toStatus: CodeStatus; reason: string; createdAt: string | null }[];
  /** Visitor reports by kind (worked, expired, invalid...). */
  feedback: Record<string, number>;
}
export interface BulkResult { id: string; ok: boolean; error: string | null; errorCode: string | null }
export interface ReviewCounts { pending: number; flagged: number }

export type CodeSort = 'newest' | 'expiring' | 'review';
export interface CodeListFilter { q?: string; gameId?: string; status?: CodeStatus[]; needsReview?: boolean; sort?: CodeSort; page?: number; pageSize?: number }
export const CODES_PAGE_SIZE = 20;
/** A plain link: the session cookie goes with it and the API answers with a CSV attachment (owner only). */

const SORT = { newest: '-discoveredAt', expiring: 'expiresAt', review: 'review' } as const;

/** Query of GET /api/v1/admin/codes; empty values are left out, `status` repeats. */
export const codesQuery = (f: CodeListFilter) => ({
  page: f.page ?? 1,
  pageSize: f.pageSize ?? CODES_PAGE_SIZE,
  sort: SORT[f.sort ?? 'newest'],
  ...(f.q && { q: f.q }),
  ...(f.gameId && { gameId: f.gameId }),
  ...(f.status?.length && { status: f.status }),
  ...(f.needsReview && { needsReview: true }),
});

/** The CSV of the list as filtered on screen (same query, no paging). */
export function codesExportHref(f: CodeListFilter): string {
  const { page: _page, pageSize: _size, ...query } = codesQuery(f);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const one of Array.isArray(value) ? value : [value]) params.append(key, String(one));
  }
  const text = params.toString();
  return `/admin-api/codes/export${text ? `?${text}` : ''}`;
}

export const toCodeRow = (c: Schemas['AdminCodeResponse']): CodeRow => ({
  id: c.id, gameId: c.gameId, gameSlug: c.gameSlug, gameName: c.gameName ?? c.gameSlug, code: c.code, status: c.status,
  regionScope: c.regionScope, platformScope: c.platformScope, serverScope: c.serverScope, minRequirements: c.minRequirements, adminNotes: c.adminNotes,
  expiresAt: c.expiresAt, discoveredAt: c.discoveredAt, publishedAt: c.publishedAt, lastVerifiedAt: c.lastVerifiedAt,
  confidenceScore: c.confidenceScore, needsReview: c.needsReview, sourceCount: c.sourceCount,
  rewards: c.rewards.map((r) => ({ id: r.id, itemName: r.itemName, quantity: r.quantity, descriptions: r.descriptions })),
});

export const toCodeDetail = (c: Schemas['AdminCodeDetailResponse']): CodeDetailView => ({
  ...toCodeRow(c),
  sources: c.sources.map((s) => ({ id: s.id, sourceName: s.sourceName, sourceUrl: s.sourceUrl, reliability: s.reliability, seenAt: s.seenAt })),
  history: c.history.map((h) => ({ id: h.id, fromStatus: h.fromStatus, toStatus: h.toStatus, reason: h.reason, createdAt: h.createdAt })),
  feedback: c.feedback,
});

export async function listAdminCodes(filter: CodeListFilter): Promise<Page<CodeRow>> {
  const data = unwrap(await adminApi.GET('/api/v1/admin/codes', { params: { query: codesQuery(filter) } }));
  return { ...data, items: data.items.map(toCodeRow) };
}

const at = (id: string) => ({ params: { path: { code_id: id } } });

export const getCode = async (id: string) => toCodeDetail(unwrap(await adminApi.GET('/api/v1/admin/codes/{code_id}', at(id))));
export const createCode = async (body: Schemas['CreateCodeRequest']) => toCodeDetail(unwrap(await adminApi.POST('/api/v1/admin/codes', { body })));
export const updateCode = async (id: string, body: Schemas['UpdateCodeRequest']) => toCodeDetail(unwrap(await adminApi.PATCH('/api/v1/admin/codes/{code_id}', { ...at(id), body })));
/** `verified` publishes as `active` instead of `announced`. */
export const approveCode = async (id: string, body: { verified: boolean; reason: string }) => toCodeDetail(unwrap(await adminApi.POST('/api/v1/admin/codes/{code_id}/actions/approve', { ...at(id), body })));
export const rejectCode = async (id: string, reason: string) => toCodeDetail(unwrap(await adminApi.POST('/api/v1/admin/codes/{code_id}/actions/reject', { ...at(id), body: { reason } })));
export const setCodeStatus = async (id: string, status: CodeStatus, reason: string) => toCodeDetail(unwrap(await adminApi.POST('/api/v1/admin/codes/{code_id}/actions/set-status', { ...at(id), body: { status, reason } })));
export const bulkSetStatus = async (ids: string[], status: CodeStatus, reason: string): Promise<BulkResult[]> => unwrap(await adminApi.POST('/api/v1/admin/codes/actions/bulk-set-status', { body: { ids, status, reason } })).results.map((r) => ({ id: r.id, ok: r.ok, error: r.error, errorCode: r.errorCode }));
export const deleteCodes = async (ids: string[]) => unwrap(await adminApi.POST('/api/v1/admin/codes/actions/bulk-delete', { body: { ids } })).deleted;

export async function reviewCounts(): Promise<ReviewCounts> {
  const { review } = unwrap(await adminApi.GET('/api/v1/admin/dashboard'));
  return { pending: review.pending, flagged: review.flagged };
}
