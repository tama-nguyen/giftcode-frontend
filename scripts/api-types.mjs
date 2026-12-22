// Generates src/shared/api/generated/schema.d.ts from the FastAPI contract (../backend/openapi.json).
//   npm run api:types   write the types
//   npm run api:check   fail when the committed types differ from the contract
// Until the backend publishes openapi.json this is a no-op that says so; the UI runs on the NestJS
// shapes in src/shared/api/contracts meanwhile (../backend/docs/decisions/0010).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SPEC = '../backend/openapi.json';
const OUT = 'src/shared/api/generated/schema.d.ts';
const check = process.argv.includes('--check');

if (!existsSync(SPEC)) {
  console.log(`api:types: ${SPEC} not found yet, nothing to generate (still on the NestJS contract).`);
  process.exit(0);
}
const target = check ? join(mkdtempSync(join(tmpdir(), 'api-types-')), 'schema.d.ts') : OUT;
execFileSync('npx', ['--no-install', 'openapi-typescript', SPEC, '-o', target], { stdio: 'inherit' });
if (check) {
  const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === readFileSync(target, 'utf8');
  if (!same) { console.error(`api:check: ${OUT} is out of date. Run npm run api:types.`); process.exit(1); }
  console.log('api:check: types match the contract.');
}
