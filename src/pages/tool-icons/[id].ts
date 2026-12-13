import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  if (!params.id) return new Response(null, { status: 404 });

  try {
    const icon = await env.martinhajek_me.prepare(
      'SELECT data, content_type FROM tool_icons WHERE tool_id = ?'
    ).bind(params.id).first<{ data: number[]; content_type: string }>();
    if (!icon) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(icon.data), {
      headers: {
        'Content-Type': icon.content_type,
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch {
    console.error('Unable to load tool icon from D1.');
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
};
