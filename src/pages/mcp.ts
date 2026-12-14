import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { handleMcp } from '../lib/mcp-server.mjs';

export const prerender = false;
export const ALL: APIRoute = ({ request }) => handleMcp(request, env.martinhajek_me);
