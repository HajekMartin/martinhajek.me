import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { z } from 'zod';
import { verifyBearerToken } from './mcp-tokens.mjs';

// Only these tables and columns are reachable. Token data and SQL are never exposed.
const tables = {
  work_experiences: { keys: ['id'], columns: ['id', 'company', 'start_date', 'end_date', 'source_url'] },
  work_experience_translations: { keys: ['experience_id', 'locale'], columns: ['experience_id', 'locale', 'role', 'description'] },
  tools: { keys: ['id'], columns: ['id', 'name', 'category', 'url', 'logo_path', 'sort_order'] },
  tool_icons: { keys: ['tool_id'], columns: ['tool_id', 'data', 'content_type'] },
  blog_posts: { keys: ['id'], columns: ['id', 'slug', 'published_at'] },
  blog_post_translations: { keys: ['post_id', 'locale'], columns: ['post_id', 'locale', 'title', 'summary', 'body'] },
  contact_methods: { keys: ['id'], columns: ['id', 'type', 'value', 'sort_order', 'is_public'] },
  contact_method_translations: { keys: ['contact_method_id', 'locale'], columns: ['contact_method_id', 'locale', 'label', 'display_text'] },
};
const result = value => ({ content: [{ type: 'text', text: JSON.stringify(value) }] });
const fail = message => ({ isError: true, content: [{ type: 'text', text: message }] });
function definition(table) {
  if (!Object.hasOwn(tables, table)) throw new Error('Unknown content table');
  return tables[table];
}
function checkedValues(table, values, keysOnly = false) {
  const schema = definition(table);
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('Expected an object');
  const entries = Object.entries(values);
  const allowed = keysOnly ? schema.keys : schema.columns;
  if (entries.some(([key, value]) => !allowed.includes(key) || !(value === null || typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))))) throw new Error('Invalid column or value');
  if (schema.keys.some(key => typeof values[key] !== 'string' || !values[key])) throw new Error('All primary key fields are required');
  if (table === 'tool_icons' && Object.hasOwn(values, 'data')) {
    const encoded = values.data;
    if (typeof encoded !== 'string' || encoded.length > 349528 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded)) throw new Error('Icon data must be base64, up to 256 KiB');
    const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    if (!bytes.length || bytes.length > 262144) throw new Error('Icon data must be up to 256 KiB');
    values = { ...values, data: bytes };
  }
  return { schema, values };
}
function createServer(db) {
  const server = new McpServer({ name: 'martinhajek-content', version: '1.0.0' });
  const table = z.string().describe('Content table name');
  const values = z.record(z.string(), z.union([z.string(), z.number(), z.null()]));
  const wrap = fn => async args => { try { return result(await fn(args)); } catch (error) { return fail(error instanceof Error ? error.message : 'Operation failed'); } };
  server.registerTool('content_schema', { description: 'List editable content tables, columns and primary keys. Blog translation body uses GitHub Flavored Markdown with sanitized HTML and image URLs. Icon data is base64.', inputSchema: {} }, wrap(async () => tables));
  server.registerTool('list_content', { description: 'Read content rows, including drafts and private contacts. Icon data is base64.', inputSchema: { table, limit: z.number().int().min(1).max(100).default(50), offset: z.number().int().min(0).default(0) } }, wrap(async ({ table, limit, offset }) => {
    const schema = definition(table);
    const rows = (await db.prepare(`SELECT ${schema.columns.join(', ')} FROM ${table} ORDER BY ${schema.keys.join(', ')} LIMIT ? OFFSET ?`).bind(limit, offset).all()).results;
    if (table === 'tool_icons') for (const row of rows) {
      const bytes = new Uint8Array(row.data); let binary = '';
      for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      row.data = btoa(binary);
    }
    return rows;
  }));
  server.registerTool('update_content', { description: 'Update fields of one existing row identified by its complete primary key. Blog translation body uses GitHub Flavored Markdown with sanitized HTML and image URLs.', inputSchema: { table, keys: values, values } }, wrap(async ({ table, keys, values }) => {
    const schema = definition(table);
    checkedValues(table, keys, true);
    if (Object.keys(values).length === 0 || Object.keys(values).some(key => schema.keys.includes(key))) throw new Error('Provide non-key fields to update');
    const checked = checkedValues(table, { ...values, ...keys });
    const fields = Object.keys(values);
    const changed = await db.prepare(`UPDATE ${table} SET ${fields.map(key => `${key} = ?`).join(', ')} WHERE ${schema.keys.map(key => `${key} = ?`).join(' AND ')}`).bind(...fields.map(key => checked.values[key]), ...schema.keys.map(key => keys[key])).run();
    return { ok: true, changes: changed.meta?.changes ?? changed.changes };
  }));
  server.registerTool('upsert_content', { description: 'Insert or update one content row by primary key. Blog translation body uses GitHub Flavored Markdown with sanitized HTML and image URLs. Use base64 for tool_icons.data. For publication set blog_posts.published_at to an ISO timestamp; null means draft.', inputSchema: { table, values } }, wrap(async ({ table, values }) => {
    const checked = checkedValues(table, values); const entries = Object.entries(checked.values);
    const columns = entries.map(([key]) => key); const updates = columns.filter(key => !checked.schema.keys.includes(key));
    const conflict = updates.length ? `DO UPDATE SET ${updates.map(key => `${key}=excluded.${key}`).join(', ')}` : 'DO NOTHING';
    await db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')}) ON CONFLICT (${checked.schema.keys.join(', ')}) ${conflict}`).bind(...entries.map(([, value]) => value)).run();
    return { ok: true };
  }));
  server.registerTool('delete_content', { description: 'Delete one content row by its complete primary key. Related rows can be deleted by database cascades.', inputSchema: { table, keys: values } }, wrap(async ({ table, keys }) => {
    const checked = checkedValues(table, keys, true);
    const deleted = await db.prepare(`DELETE FROM ${table} WHERE ${checked.schema.keys.map(key => `${key} = ?`).join(' AND ')}`).bind(...checked.schema.keys.map(key => checked.values[key])).run();
    return { ok: true, changes: deleted.meta?.changes ?? deleted.changes };
  }));
  return server;
}
export async function handleMcp(request, db) {
  const token = /^Bearer (mcp_[A-Za-z0-9_-]{43})$/.exec(request.headers.get('authorization') ?? '')?.[1];
  try {
    if (!token || !await verifyBearerToken(db, token)) return new Response('Unauthorized', { status: 401, headers: { 'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store' } });
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return new Response('Forbidden', { status: 403, headers: { 'Cache-Control': 'no-store' } });
    const server = createServer(db);
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    const response = await transport.handleRequest(request);
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('MCP request failed', error instanceof Error ? error.name : 'UnknownError');
    return new Response('Service unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
