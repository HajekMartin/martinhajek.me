import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const script = fileURLToPath(new URL('./configure-cloudflare.mjs', import.meta.url));
const databaseId = '11111111-2222-4333-8444-555555555555';
const localId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'martinhajek-config-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const template = JSON.stringify({
    name: 'martinhajek-me',
    assets: { directory: './dist' },
    d1_databases: [{ binding: 'martinhajek_me', database_name: 'martinhajek-me', database_id: '<D1_DATABASE_ID>' }],
  });
  writeFileSync(join(cwd, 'wrangler.jsonc'), template);
  const env = { ...process.env };
  delete env.D1_DATABASE_ID;
  return {
    cwd, template,
    run(extra = {}) { return spawnSync(process.execPath, [script], { cwd, env: { ...env, ...extra }, encoding: 'utf8' }); },
    config() { return JSON.parse(readFileSync(join(cwd, 'wrangler.generated.json'), 'utf8')); },
  };
}

test('generates the D1 binding without changing the public template or printing the ID', (t) => {
  const f = fixture(t);
  const result = f.run({ D1_DATABASE_ID: databaseId });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(f.config().d1_databases[0].database_id, databaseId);
  assert.equal(f.config().assets.directory, './dist');
  assert.equal(readFileSync(join(f.cwd, 'wrangler.jsonc'), 'utf8'), f.template);
  assert.ok(!(result.stdout + result.stderr).includes(databaseId));
});

test('loads a local ID from .env while preferring the build environment', (t) => {
  const f = fixture(t);
  writeFileSync(join(f.cwd, '.env'), `D1_DATABASE_ID=${localId}\n`);
  assert.equal(f.run().status, 0);
  assert.equal(f.config().d1_databases[0].database_id, localId);
  assert.equal(f.run({ D1_DATABASE_ID: databaseId }).status, 0);
  assert.equal(f.config().d1_databases[0].database_id, databaseId);
});

test('stops with an actionable error when the ID is missing', (t) => {
  const f = fixture(t);
  const result = f.run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /D1_DATABASE_ID/);
  assert.equal(existsSync(join(f.cwd, 'wrangler.generated.json')), false);
});

test('rejects invalid IDs without printing their value', (t) => {
  const f = fixture(t);
  const invalid = 'private-invalid-value';
  const result = f.run({ D1_DATABASE_ID: invalid });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /UUID/);
  assert.ok(!(result.stdout + result.stderr).includes(invalid));
  assert.equal(existsSync(join(f.cwd, 'wrangler.generated.json')), false);
});
