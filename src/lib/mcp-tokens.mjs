import { createRemoteJWKSet, customFetch, errors, jwtVerify } from 'jose';

export async function verifyAccess(request, team, audience, keyResolver) {
  const assertion = request.headers.get('Cf-Access-Jwt-Assertion');
  const teamPresent = typeof team === 'string' && team.length > 0;
  const audiencePresent = typeof audience === 'string' && audience.length > 0;
  const teamFormatValid = teamPresent && /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team);
  const diagnostic = {
    jwtPresent: !!assertion, teamPresent, audiencePresent, teamFormatValid,
    audienceFormatValid: audiencePresent && /^[a-f0-9]{64}$/i.test(audience),
    jwks: keyResolver ? 'injected' : 'not_attempted', signature: 'not_checked',
  };
  const report = (event, details = {}) => console.log({ event, ...diagnostic, ...details });
  if (!teamPresent || !audiencePresent || !teamFormatValid) {
    report(!teamPresent || !audiencePresent ? 'ACCESS_CONFIGURATION_MISSING' : 'ACCESS_CONFIGURATION_INVALID');
    return false;
  }
  if (!assertion) { report('ACCESS_JWT_MISSING'); return false; }
  try {
    const issuer = `https://${team}`;
    const keys = keyResolver ?? createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`), {
      [customFetch]: async (...args) => {
        diagnostic.jwks = 'fetch_failed';
        const response = await fetch(...args);
        diagnostic.jwks = response.status === 200 ? 'http_200' : 'http_error';
        return response;
      },
    });
    const resolver = async (...args) => {
      try {
        const key = await keys(...args);
        if (!keyResolver) diagnostic.jwks = 'key_resolved';
        return key;
      } catch (error) {
        if (!keyResolver && diagnostic.jwks === 'http_200') diagnostic.jwks = 'key_resolution_failed';
        throw error;
      }
    };
    await jwtVerify(assertion, resolver, { issuer, audience, algorithms: ['RS256'], requiredClaims: ['exp', 'iat', 'sub'] });
    diagnostic.signature = 'valid';
    report('ACCESS_AUTHENTICATION_SUCCESS');
    return true;
  } catch (error) {
    // Do not log error messages, causes or payloads; they can contain sensitive data.
    const knownErrors = Object.entries(errors).filter(([, type]) => typeof type === 'function' && error instanceof type);
    const [errorType, errorClass] = knownErrors.at(-1) ?? [];
    const errorCode = errorClass?.code ?? null;
    let event = 'ACCESS_JWT_INVALID';
    if (error instanceof errors.JWTExpired) event = 'ACCESS_JWT_EXPIRED';
    else if (error instanceof errors.JWTClaimValidationFailed && error.claim === 'aud') event = 'ACCESS_AUDIENCE_MISMATCH';
    else if (error instanceof errors.JWTClaimValidationFailed && error.claim === 'iss') event = 'ACCESS_ISSUER_MISMATCH';
    else if (diagnostic.jwks === 'fetch_failed' || diagnostic.jwks === 'http_error' || (diagnostic.jwks === 'key_resolution_failed' && error instanceof errors.JOSEError && error.code === 'ERR_JOSE_GENERIC') || error instanceof errors.JWKSTimeout || error instanceof errors.JWKSInvalid) event = 'ACCESS_JWKS_FETCH_FAILED';
    if (error instanceof errors.JWTExpired || error instanceof errors.JWTClaimValidationFailed) diagnostic.signature = 'valid';
    else if (error instanceof errors.JWSSignatureVerificationFailed) diagnostic.signature = 'invalid';
    report(event, { errorType: errorType ?? (error instanceof TypeError ? 'TypeError' : 'UnknownError'), errorCode });
    return false;
  }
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

