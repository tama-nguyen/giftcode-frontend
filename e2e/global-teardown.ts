import { execFileSync } from 'node:child_process';
import { request, type APIRequestContext, type FullConfig } from '@playwright/test';
import { apiLogin } from './helpers';

/**
 * Removes what the specs created, so test data never shows on the public site. Everything a spec
 * creates carries an e2e prefix: game slugs `e2e-…`, codes `E2E…`, platforms `e2e-vr-…`, the source
 * "E2E manual source" (it cannot be deleted: it is only detached from its games) and the fake AdSense
 * unit 9876543210. Also removed: the empty draft `no-translation` a backend test leaves behind when it
 * is pointed at this database.
 *
 * The admin API goes first, so public pages are revalidated. It refuses to delete a game that ever had
 * a code or a submission (deleted codes are kept), so those rows are then removed with SQL in the dev
 * Postgres container: E2E_PG_CONTAINER (default giftcode-platform-postgres-1), E2E_PG_DB (default
 * giftcode_py, the database of the API under test), E2E_PG_USER (default gift). It never fails the
 * run; E2E_KEEP_DATA=1 keeps the data for debugging.
 */
export const CLEANUP_SQL = `
BEGIN;
CREATE TEMP TABLE e2e_games ON COMMIT DROP AS SELECT id FROM games WHERE slug LIKE 'e2e-%';
CREATE TEMP TABLE e2e_codes ON COMMIT DROP AS
  SELECT id FROM giftcodes WHERE code_raw ILIKE 'e2e%' OR game_id IN (SELECT id FROM e2e_games);
DELETE FROM submissions WHERE code_raw ILIKE 'e2e%' OR game_id IN (SELECT id FROM e2e_games) OR giftcode_id IN (SELECT id FROM e2e_codes);
UPDATE giftcodes SET merged_into = NULL WHERE merged_into IN (SELECT id FROM e2e_codes);
DELETE FROM giftcodes WHERE id IN (SELECT id FROM e2e_codes);
DELETE FROM games WHERE id IN (SELECT id FROM e2e_games);
-- the backend's "game without translations" test row, only while it is still an empty draft
DELETE FROM games g WHERE g.slug = 'no-translation' AND g.status = 'draft'
  AND NOT EXISTS (SELECT 1 FROM giftcodes c WHERE c.game_id = g.id)
  AND NOT EXISTS (SELECT 1 FROM game_translations t WHERE t.game_id = g.id);
COMMIT;
`;

function purge() {
  const container = process.env.E2E_PG_CONTAINER ?? 'giftcode-platform-postgres-1';
  const db = process.env.E2E_PG_DB ?? 'giftcode_py';
  const user = process.env.E2E_PG_USER ?? 'gift';
  try {
    execFileSync('docker', ['exec', '-i', container, 'psql', '-v', 'ON_ERROR_STOP=1', '-q', '-U', user, '-d', db], { input: CLEANUP_SQL, stdio: ['pipe', 'ignore', 'pipe'] });
  } catch (e) {
    console.warn(`[e2e teardown] could not remove e2e rows from ${container}/${db}: ${(e as Error).message.split('\n')[0]}`);
  }
}

const FAKE_SLOT = '9876543210';
type Headers = Record<string, string>;

async function list<T>(api: APIRequestContext, path: string): Promise<T[]> {
  const res = await api.get(path);
  if (!res.ok()) throw new Error(`GET ${path}: ${res.status()}`);
  return ((await res.json()) as { items: T[] }).items;
}

async function send(api: APIRequestContext, headers: Headers, method: 'post' | 'patch' | 'delete', path: string, data?: unknown) {
  const res = await api[method](path, { headers, data });
  if (!res.ok()) console.warn(`[e2e teardown] ${method.toUpperCase()} ${path}: ${res.status()} ${await res.text()}`);
}

/** Deletes every code the query returns that passes `mine`, a page at a time. */
async function deleteCodes(api: APIRequestContext, headers: Headers, query: string, mine: (code: string) => boolean) {
  for (let turn = 0; turn < 20; turn++) {
    const ids = (await list<{ id: string; code: string }>(api, `/admin-api/codes?pageSize=100&${query}`)).filter((c) => mine(c.code)).map((c) => c.id);
    if (!ids.length) return;
    await send(api, headers, 'post', '/admin-api/codes/actions/bulk-delete', { ids });
  }
}

export default async function globalTeardown(config: FullConfig) {
  if (process.env.E2E_KEEP_DATA === '1') return;
  const api = await request.newContext({ baseURL: config.projects[0]?.use.baseURL });
  try {
    const headers = await apiLogin(api);
    const sources = await list<{ id: string; name: string }>(api, '/admin-api/sources?pageSize=100');
    for (const s of sources.filter((x) => x.name.startsWith('E2E '))) await send(api, headers, 'patch', `/admin-api/sources/${s.id}`, { enabled: false, games: [] });
    const games = (await list<{ id: string; slug: string; status: string }>(api, '/admin-api/games?pageSize=100&q=e2e')).filter((g) => g.slug.startsWith('e2e-'));
    for (const g of games) {
      await deleteCodes(api, headers, `gameId=${g.id}`, () => true);
      if (g.status === 'published') await send(api, headers, 'post', `/admin-api/games/${g.id}/actions/unpublish`);
    }
    // codes the specs may have put on real games
    await deleteCodes(api, headers, 'q=E2E', (code) => code.toUpperCase().startsWith('E2E'));
    purge();
    const platforms = await list<{ slug: string }>(api, '/admin-api/platforms?pageSize=100');
    for (const p of platforms.filter((x) => x.slug.startsWith('e2e-'))) await send(api, headers, 'delete', `/admin-api/platforms/${p.slug}`);
    const ads = (await (await api.get('/admin-api/ads')).json()) as { placements: { id: string; config: { slotId?: string; title?: string } }[] };
    for (const p of ads.placements.filter((x) => x.config.slotId === FAKE_SLOT || x.config.title?.startsWith('E2E '))) await send(api, headers, 'delete', `/admin-api/ad-placements/${p.id}`);
  } catch (e) {
    console.warn(`[e2e teardown] could not remove e2e data: ${(e as Error).message.split('\n')[0]}`);
  } finally {
    await api.dispose();
  }
}
