import { readFileSync, writeFileSync } from 'node:fs';

try {
  process.loadEnvFile('.env');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const databaseId = process.env.D1_DATABASE_ID?.trim();
if (!databaseId) {
  console.error('Chybí D1_DATABASE_ID. Nastavte jej v místním .env nebo v Cloudflare Settings → Build → Build variables and secrets.');
  process.exit(1);
}
if (!/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(databaseId)) {
  console.error('D1_DATABASE_ID musí být platné UUID.');
  process.exit(1);
}

// The public template uses JSON syntax, without JSONC comments.
const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
const database = config.d1_databases.find((entry) => entry.binding === 'martinhajek_me');
database.database_id = databaseId;
writeFileSync('wrangler.generated.json', `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
console.log('Cloudflare konfigurace připravena.');
