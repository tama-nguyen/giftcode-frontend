import { execFileSync } from 'node:child_process';

/**
 * Removes what the e2e specs created, so test data never shows on the public site. Every game,
 * code and submission a spec creates is named with the `e2e`/`E2E` prefix (game slug `e2e-game-…`,
 * codes `E2ECODE…`, `E2ESUB…`, `E2EOLD…`, imported codes of an e2e game), and only those rows go.
 *
 * NestJS has no endpoint to delete a game, so this runs SQL in the dev Postgres container.
 *   E2E_PG_CONTAINER (default giftcode-platform-postgres-1), E2E_PG_DB (default giftcode_ui),
 *   E2E_PG_USER (default gift). E2E_KEEP_DATA=1 keeps the data for debugging.
 * Without docker or the container it warns and leaves the data; it never fails the run.
 */
export const CLEANUP_SQL = `
BEGIN;
CREATE TEMP TABLE e2e_games ON COMMIT DROP AS SELECT id FROM games WHERE slug ILIKE 'e2e%';
CREATE TEMP TABLE e2e_codes ON COMMIT DROP AS
  SELECT id FROM giftcodes WHERE code_raw ILIKE 'e2e%' OR game_id IN (SELECT id FROM e2e_games);
DELETE FROM submissions WHERE code_raw ILIKE 'e2e%' OR game_id IN (SELECT id FROM e2e_games) OR giftcode_id IN (SELECT id FROM e2e_codes);
UPDATE giftcodes SET merged_into = NULL WHERE merged_into IN (SELECT id FROM e2e_codes);
DELETE FROM giftcodes WHERE id IN (SELECT id FROM e2e_codes);
DELETE FROM games WHERE id IN (SELECT id FROM e2e_games);
COMMIT;
`;

export default function globalTeardown() {
  if (process.env.E2E_KEEP_DATA === '1') return;
  const container = process.env.E2E_PG_CONTAINER ?? 'giftcode-platform-postgres-1';
  const db = process.env.E2E_PG_DB ?? 'giftcode_ui';
  const user = process.env.E2E_PG_USER ?? 'gift';
  try {
    execFileSync('docker', ['exec', '-i', container, 'psql', '-v', 'ON_ERROR_STOP=1', '-q', '-U', user, '-d', db], { input: CLEANUP_SQL, stdio: ['pipe', 'ignore', 'pipe'] });
  } catch (e) {
    console.warn(`[e2e teardown] could not remove e2e data from ${container}/${db}: ${(e as Error).message.split('\n')[0]}`);
  }
}
