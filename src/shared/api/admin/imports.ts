import type { Schemas } from '../types';
import { adminApi, unwrap } from './http';

export type ImportLine = Pick<Schemas['ImportLineResponse'], 'line' | 'code' | 'state' | 'error' | 'existingId'>;
export interface ImportOutcome { committed: boolean; results: ImportLine[] }
export interface QuickImportInput { gameId: string; text: string; status: 'pending' | 'announced' | 'active'; sourceUrl: string; commit: boolean }

/** Without `commit` it only previews (duplicates included). */
export async function quickImport({ sourceUrl, ...input }: QuickImportInput): Promise<ImportOutcome> {
  // the API refuses an explicit null or empty link, so it is left out
  const url = sourceUrl.trim();
  const data = unwrap(await adminApi.POST('/api/v1/admin/codes/actions/quick-import', { body: { ...input, ...(url && { sourceUrl: url }) } }));
  return { committed: data.committed, results: data.results.map((r) => ({ line: r.line, code: r.code, state: r.state, error: r.error, existingId: r.existingId })) };
}
