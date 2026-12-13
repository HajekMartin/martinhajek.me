import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { getExperiences, getExperiencePageData } from '../src/lib/experiences.ts';

function fixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec('PRAGMA foreign_keys = ON');
  const migrations = new URL('../migrations/', import.meta.url);
  for (const file of readdirSync(migrations).filter((file) => file.endsWith('.sql')).sort()) {
    sqlite.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  // Execute the production query against SQLite using D1's prepare/bind/all shape.
  const db = {
    prepare(query) {
      return {
        bind(...values) {
          return { async all() { return { results: sqlite.prepare(query).all(...values) }; } };
        },
      };
    },
  };
  return { sqlite, db };
}

test('reads seeded experience in date order with the requested translation', async (t) => {
  const { db } = fixture(t);
  const cs = await getExperiences(db, 'cs');
  const en = await getExperiences(db, 'en');
  assert.deepEqual(cs.map((entry) => entry.company), ['KAMAX', 'ioLabs', 'KAMAX', 'Fundpeak Inc.']);
  assert.equal(cs[0].startDate, '2025-01');
  assert.equal(cs[0].endDate, null);
  assert.equal(cs[0].role, 'Softwarový inženýr');
  assert.equal(en[0].role, 'Software Engineer');
  assert.equal(cs[1].endDate, '2024-11');
  assert.equal(en[3].startDate, '2020-09');
  assert.equal(cs[0].description.length, 2);
  assert.ok(en[0].description[0].includes('.NET'));
});

test('returns edited database content on the next read', async (t) => {
  const { db, sqlite } = fixture(t);
  const [before] = await getExperiences(db, 'cs');
  sqlite.prepare('UPDATE work_experience_translations SET role = ? WHERE experience_id = ? AND locale = ?')
    .run('Upravená pozice', before.id, 'cs');
  assert.equal((await getExperiences(db, 'cs'))[0].role, 'Upravená pozice');
  assert.equal((await getExperiences(db, 'en'))[0].role, 'Software Engineer');
});

test('supports an empty database without a hardcoded fallback', async (t) => {
  const { db, sqlite } = fixture(t);
  sqlite.exec('DELETE FROM work_experiences');
  assert.deepEqual(await getExperiences(db, 'cs'), []);
});

test('rejects invalid date ranges and malformed descriptions', async (t) => {
  const { db, sqlite } = fixture(t);
  assert.throws(() => sqlite.exec("UPDATE work_experiences SET end_date = '2020-01' WHERE start_date = '2025-01'"));
  assert.throws(() => sqlite.exec("UPDATE work_experiences SET start_date = '2025-13'"));
  assert.throws(() => sqlite.exec("UPDATE work_experience_translations SET description = 'invalid JSON'"));
  sqlite.exec("UPDATE work_experience_translations SET description = '[42]' WHERE locale = 'cs'");
  await assert.rejects(getExperiences(db, 'cs'), /description/i);
  const page = await getExperiencePageData(db, 'cs');
  assert.equal(page.unavailable, true);
  assert.deepEqual(page.entries, []);
});
