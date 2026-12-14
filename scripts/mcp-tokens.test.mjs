import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createToken, hashToken, isAllowedMutation } from '../src/lib/mcp-tokens.mjs';

test('Access diagnostics classify failures without exposing credentials', async () => {
  const { generateKeyPair, SignJWT, createLocalJWKSet, exportJWK } = await import('jose');
  const { verifyAccess } = await import('../src/lib/mcp-tokens.mjs');
  const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true });
  const jwk = await exportJWK(publicKey);
  jwk.kid = 'test';
  const keys = createLocalJWKSet({ keys: [jwk] });
  const logs = [];
  const original = console.log;
  console.log = entry => logs.push(entry);
  try {
    const make = async (issuer, aud, exp) => new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'test' }).setIssuer(issuer).setAudience(aud).setSubject('user').setIssuedAt().setExpirationTime(exp).sign(privateKey);
    const run = async (token, team = 'team.cloudflareaccess.com', aud = 'app') => {
      logs.length = 0;
      const request = new Request('https://example.com/admin/', { headers: token ? { 'Cf-Access-Jwt-Assertion': token, Authorization: 'Bearer sensitive-bearer', Cookie: 'sensitive-cookie' } : {} });
      const ok = await verifyAccess(request, team, aud, keys);
      assert.doesNotMatch(JSON.stringify(logs), /sensitive-bearer|sensitive-cookie/);
      if (token) assert.ok(!JSON.stringify(logs).includes(token));
      return { ok, entry: logs.at(-1) };
    };
    let result = await run(null, undefined, '');
    assert.equal(result.ok, false);
    assert.equal(result.entry.event, 'ACCESS_CONFIGURATION_MISSING');
    assert.equal(result.entry.jwtPresent, false);
    assert.equal(result.entry.audiencePresent, false);
    result = await run('invalid');
    assert.equal(result.entry.event, 'ACCESS_JWT_INVALID');
    assert.equal(result.entry.errorCode, 'ERR_JWS_INVALID');
    result = await run(await make('https://team.cloudflareaccess.com', 'other', '1h'));
    assert.equal(result.entry.event, 'ACCESS_AUDIENCE_MISMATCH');
    result = await run(await make('https://wrong.cloudflareaccess.com', 'app', '1h'));
    assert.equal(result.entry.event, 'ACCESS_ISSUER_MISMATCH');
    result = await run(await make('https://team.cloudflareaccess.com', 'app', '0s'));
    assert.equal(result.entry.event, 'ACCESS_JWT_EXPIRED');
    result = await run(await make('https://team.cloudflareaccess.com', 'app', '1h'));
    assert.equal(result.ok, true);
    assert.equal(result.entry.event, 'ACCESS_AUTHENTICATION_SUCCESS');
    assert.equal(result.entry.signature, 'valid');
  } finally { console.log = original; }
});

test('Wrangler retains dashboard variables on deployment', async () => {
  const { readFileSync } = await import('node:fs');
  const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(config.keep_vars, true);
});

test('Access diagnostics report JWKS fetch and signature failures', async () => {
  const { generateKeyPair, SignJWT, exportJWK } = await import('jose');
  const { verifyAccess } = await import('../src/lib/mcp-tokens.mjs');
  const first = await generateKeyPair('RS256', { extractable: true });
  const second = await generateKeyPair('RS256', { extractable: true });
  const jwk = await exportJWK(second.publicKey);
  jwk.kid = 'key';
  const token = await new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'key' }).setIssuer('https://team.cloudflareaccess.com').setAudience('app').setSubject('user').setIssuedAt().setExpirationTime('1h').sign(first.privateKey);
  const request = new Request('https://example.com/admin/', { headers: { 'Cf-Access-Jwt-Assertion': token } });
  const originalFetch = globalThis.fetch;
  const originalLog = console.log;
  const logs = [];
  console.log = value => logs.push(value);
  try {
    globalThis.fetch = async () => new Response('', { status: 503 });
    assert.equal(await verifyAccess(request, 'team.cloudflareaccess.com', 'app'), false);
    assert.equal(logs.at(-1).event, 'ACCESS_JWKS_FETCH_FAILED');
    assert.equal(logs.at(-1).jwks, 'http_error');
    globalThis.fetch = async () => Response.json({ keys: [jwk] });
    assert.equal(await verifyAccess(request, 'team.cloudflareaccess.com', 'app'), false);
    assert.equal(logs.at(-1).signature, 'invalid');
    assert.equal(logs.at(-1).jwks, 'key_resolved');
    assert.equal(logs.at(-1).errorCode, 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED');
    assert.ok(!JSON.stringify(logs).includes(token));
  } finally { globalThis.fetch = originalFetch; console.log = originalLog; }
});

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
