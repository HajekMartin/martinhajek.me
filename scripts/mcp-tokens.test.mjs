import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createToken, hashToken, isAllowedMutation } from '../src/lib/mcp-tokens.mjs';

test('tokens are unique and stored as hashes', async () => {
  const a = await createToken();
  const b = await createToken();
  assert.notEqual(a.token, b.token);
  assert.match(a.token, /^mcp_[A-Za-z0-9_-]{43}$/);
  assert.equal(await hashToken(a.token), a.hash);
  assert.notEqual(a.hash, a.token);
  assert.equal(await hashToken('bad'), null);
});

test('mutation requires a same-origin request', () => {
  assert.equal(isAllowedMutation(new Request('https://example.com/admin/', {method:'POST', headers:{Origin:'https://example.com'}})), true);
  assert.equal(isAllowedMutation(new Request('https://example.com/admin/', {method:'POST', headers:{Origin:'https://evil.example'}})), false);
  assert.equal(isAllowedMutation(new Request('https://example.com/admin/', {method:'POST'})), false);
});

test('Access JWT checks signature, issuer, audience and expiration', async () => {
  const { generateKeyPair, SignJWT, createLocalJWKSet, exportJWK } = await import('jose');
  const { verifyAccess } = await import('../src/lib/mcp-tokens.mjs');
  const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true });
  const jwk = await exportJWK(publicKey);
  jwk.kid = 'test';
  const keys = createLocalJWKSet({ keys: [jwk] });
  const make = async (aud, exp) => new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'test' }).setIssuer('https://team.cloudflareaccess.com').setAudience(aud).setSubject('user').setIssuedAt().setExpirationTime(exp).sign(privateKey);
  const request = token => new Request('https://example.com/admin/', { headers: { 'Cf-Access-Jwt-Assertion': token } });
  assert.equal(await verifyAccess(request(await make('app', '1h')), 'team.cloudflareaccess.com', 'app', keys), true);
  assert.equal(await verifyAccess(request(await make('other', '1h')), 'team.cloudflareaccess.com', 'app', keys), false);
  assert.equal(await verifyAccess(request(await make('app', '1s')), 'team.cloudflareaccess.com', 'other', keys), false);
  assert.equal(await verifyAccess(request(await make('app', '1h')), 'evil.example', 'app', keys), false);
  assert.equal(await verifyAccess(request(await make('app', '0s')), 'team.cloudflareaccess.com', 'app', keys), false);
  assert.equal(await verifyAccess(new Request('https://example.com/admin/'), 'team.cloudflareaccess.com', 'app', keys), false);
});

test('bearer check rejects malformed and revoked tokens', async () => {
  const { verifyBearerToken } = await import('../src/lib/mcp-tokens.mjs');
  const { token, hash } = await createToken();
  let active = true;
  const db = { prepare: () => ({ bind: value => ({ first: async () => active && value === hash ? { id: '1' } : null }) }) };
  assert.equal(await verifyBearerToken(db, token), true);
  active = false;
  assert.equal(await verifyBearerToken(db, token), false);
  assert.equal(await verifyBearerToken(db, 'bad'), false);
});

test('migration stores hashes and revokes tokens independently', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { readFileSync } = await import('node:fs');
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../migrations/0012_mcp_tokens.sql', import.meta.url), 'utf8'));
  const first = await createToken();
  const second = await createToken();
  const insert = db.prepare('INSERT INTO mcp_tokens (id, name, token_hash, created_at) VALUES (?, ?, ?, ?)');
  insert.run('1', 'Codex', first.hash, '2026-01-01');
  insert.run('2', 'OpenClaw', second.hash, '2026-01-01');
  db.prepare('UPDATE mcp_tokens SET revoked_at = ? WHERE id = ?').run('2026-01-02', '1');
  const rows = db.prepare('SELECT * FROM mcp_tokens ORDER BY id').all();
  assert.equal(rows[0].token_hash, first.hash);
  assert.notEqual(rows[0].token_hash, first.token);
  assert.equal(rows[0].revoked_at, '2026-01-02');
  assert.equal(rows[1].revoked_at, null);
  db.close();
});
