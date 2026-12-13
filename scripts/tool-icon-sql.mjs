import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const [id, file] = process.argv.slice(2);
const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id) || !file || !types[extname(file).toLowerCase()]) {
  console.error('Usage: node scripts/tool-icon-sql.mjs <tool-id> <png|jpg|webp|svg|ico file>');
  process.exit(1);
}
const data = await readFile(file);
if (!data.length || data.length > 32768) {
  console.error('Icon must be between 1 and 32768 bytes.');
  process.exit(1);
}
const type = types[extname(file).toLowerCase()];
console.log(`INSERT INTO tool_icons (tool_id, data, content_type) SELECT id, X'${data.toString('hex')}', '${type}' FROM tools WHERE id = '${id}' ON CONFLICT(tool_id) DO UPDATE SET data = excluded.data, content_type = excluded.content_type;`);
