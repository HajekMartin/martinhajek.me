import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { handleMcp } from '../src/lib/mcp-server.mjs';
import { createToken } from '../src/lib/mcp-tokens.mjs';

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('CREATE TABLE mcp_tokens (id TEXT, token_hash TEXT, revoked_at TEXT); CREATE TABLE tools (id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, url TEXT NOT NULL, logo_path TEXT, sort_order INTEGER DEFAULT 0);');
  return { sqlite, prepare(sql) { let values = []; return { bind(...args) { values = args; return this; }, async first() { return sqlite.prepare(sql).get(...values) ?? null; }, async all() { return { results: sqlite.prepare(sql).all(...values) }; }, async run() { return sqlite.prepare(sql).run(...values); } }; } };
}
async function request(db, token, body) {
  return handleMcp(new Request('https://example.com/mcp/', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify(body) }), db);
}
test('requires a valid, non-revoked bearer token', async () => {
  const db = database(); const { token, hash } = await createToken();
  assert.equal((await request(db, token, {})).status, 401);
  db.sqlite.prepare('INSERT INTO mcp_tokens VALUES (?, ?, ?)').run('id', hash, 'revoked');
  assert.equal((await request(db, token, {})).status, 401);
});
test('edits content and denies access to token table', async () => {
  const db = database(); const { token, hash } = await createToken();
  db.sqlite.prepare('INSERT INTO mcp_tokens VALUES (?, ?, ?)').run('id', hash, null);
  const call = (name, args) => request(db, token, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
  let response = await call('upsert_content', { table: 'tools', values: { id: 'test', name: 'Test', category: 'technology', url: 'https://example.com' } });
  assert.equal((await response.json()).result.isError, undefined);
  assert.equal(db.sqlite.prepare('SELECT name FROM tools WHERE id = ?').get('test').name, 'Test');
  response = await call('list_content', { table: 'mcp_tokens' });
  assert.ok((await response.json()).result.isError);
});
test('updates an existing row without requiring unchanged columns', async () => {
  const db = database(); const { token, hash } = await createToken();
  db.sqlite.prepare('INSERT INTO mcp_tokens VALUES (?, ?, ?)').run('id', hash, null);
  db.sqlite.prepare('INSERT INTO tools (id, name, category, url) VALUES (?, ?, ?, ?)').run('t', 'Before', 'technology', 'https://example.com');
  const response = await request(db, token, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'update_content', arguments: { table: 'tools', keys: { id: 't' }, values: { name: 'After' } } } });
  assert.equal((await response.json()).result.isError, undefined);
  assert.equal(db.sqlite.prepare('SELECT name FROM tools WHERE id = ?').get('t').name, 'After');
});
