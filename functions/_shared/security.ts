export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

interface RateLimiterStub {
  limit(maxRequests: number, windowMs: number, now: number): Promise<RateLimitDecision>;
}

interface RateLimiterNamespace {
  idFromName(name: string): unknown;
  get(id: unknown): RateLimiterStub;
}

export interface SecurityEnv {
  RATE_LIMITER?: RateLimiterNamespace;
  RATE_LIMITER_HASH_SECRET?: string;
  CF_PAGES_BRANCH?: string;
}

type JsonBodyResult<T> =
  | { ok: true; value: T }
  | { ok: false; response: Response };

function jsonError(message: string, status: number, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

/**
 * Read a request body as a bounded stream. The byte ceiling is enforced even
 * when Content-Length is absent, misleading, or supplied by a chunked client.
 */
export async function readJsonBody<T>(request: Request, maxBytes: number): Promise<JsonBodyResult<T>> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 1_000_000) {
    return { ok: false, response: jsonError('Invalid request size configuration.', 500) };
  }

  const contentLength = request.headers.get('Content-Length');
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength.trim())) {
      return { ok: false, response: jsonError('Invalid Content-Length header.', 400) };
    }
    const declaredLength = Number(contentLength);
    if (!Number.isSafeInteger(declaredLength)) {
      return { ok: false, response: jsonError('Invalid Content-Length header.', 400) };
    }
    if (declaredLength > maxBytes) {
      return { ok: false, response: jsonError('Request body is too large.', 413) };
    }
  }

  if (!request.body) {
    return { ok: false, response: jsonError('Request body is required.', 400) };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      totalBytes += part.value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, response: jsonError('Request body is too large.', 413) };
      }
      chunks.push(part.value);
    }
  } catch {
    return { ok: false, response: jsonError('Could not read request body.', 400) };
  } finally {
    reader.releaseLock();
  }

  if (totalBytes === 0) {
    return { ok: false, response: jsonError('Request body is required.', 400) };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, value: JSON.parse(text) as T };
  } catch {
    return { ok: false, response: jsonError('Invalid JSON request body.', 400) };
  }
}

/**
 * Use an HMAC-SHA-256 pseudonym for the Cloudflare-provided client IP.
 * A secret key prevents offline dictionary matching of the resulting
 * Durable Object names. Raw IP values are never written to storage.
 */
export async function enforceRateLimit(
  request: Request,
  env: SecurityEnv,
  scope: string,
  maxRequests: number,
  windowMs: number,
): Promise<Response | null> {
  const namespace = env.RATE_LIMITER;
  const secret = env.RATE_LIMITER_HASH_SECRET;
  if (!namespace || typeof secret !== 'string' || new TextEncoder().encode(secret).byteLength < 32) {
    return jsonError('Security rate limiter is temporarily unavailable. Please try again shortly.', 503);
  }

  const clientIp = request.headers.get('CF-Connecting-IP');
  if (!clientIp || clientIp.length > 100) {
    return jsonError('Client identity could not be verified. Please try again shortly.', 503);
  }

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(clientIp));
    const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
    const branch = env.CF_PAGES_BRANCH || 'development';
    const bucketName = branch + ':' + scope + ':' + hash;
    const id = namespace.idFromName(bucketName);
    const decision = await namespace.get(id).limit(maxRequests, windowMs, Date.now());

    if (!decision.allowed) {
      const retryAfter = Math.max(1, Math.ceil((decision.resetAt - Date.now()) / 1000));
      return jsonError(
        'Too many requests. Please wait before trying again.',
        429,
        { 'Retry-After': String(retryAfter) },
      );
    }
    return null;
  } catch {
    // Fail closed: a missing or failing security dependency never disables the limit.
    return jsonError('Security rate limiter is temporarily unavailable. Please try again shortly.', 503);
  }
}
