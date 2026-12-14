import { createRemoteJWKSet, jwtVerify } from 'jose';

export async function verifyAccess(request, team, audience, keyResolver) {
  const assertion = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!assertion || !team || !audience || !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team)) return false;
  try {
    const issuer = `https://${team}`;
    const keys = keyResolver ?? createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    await jwtVerify(assertion, keys, { issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'iat', 'sub'] });
    return true;
  } catch { return false; }
}

export function isAllowedMutation(request) {
  return request.headers.get('origin') === new URL(request.url).origin;
}

export async function hashToken(token) {
  if (!/^mcp_[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function createToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = 'mcp_' + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
  return { token, hash: await hashToken(token) };
}

export async function verifyBearerToken(db, token) {
  const hash = await hashToken(token);
  if (!hash) return false;
  const result = await db.prepare('SELECT id FROM mcp_tokens WHERE token_hash = ? AND revoked_at IS NULL').bind(hash).first();
  return !!result;
}

