import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

test('contact migration stores translated public contacts in order', () => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('migrations/0011_contacts.sql', 'utf8'));
  const rows = db.prepare(`SELECT c.id, c.value, t.label FROM contact_methods c
    JOIN contact_method_translations t ON t.contact_method_id = c.id
    WHERE c.is_public = 1 AND t.locale = ? ORDER BY c.sort_order`).all('cs');
  assert.deepEqual(rows.map((row) => row.id), ['email', 'phone', 'linkedin', 'github']);
  assert.equal(rows[0].value, 'martin@martinhajek.me');
  assert.equal(rows[1].value, '+420777325091');
  assert.equal(db.prepare('SELECT count(*) AS count FROM contact_method_translations WHERE locale = ?').get('en').count, 4);
});
