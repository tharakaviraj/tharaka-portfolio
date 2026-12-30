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
 * Read JSON with a hard byte limit before decoding or parsing it.
 * This also protects requests that omit or misstate Content-Length.
 */
export async function readJsonBody<T>(request: Request, maxBytes: number): Promise<JsonBodyResult<T>> {
  const contentLength = request.headers.get('Content-Length');
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength.trim())) {
      return { ok: false, response: jsonError('Invalid Content-Length header.', 400) };
    }
    if (Number(contentLength) > maxBytes) {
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
        await reader.cancel();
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
 * Apply a per-IP, per-endpoint fixed-window limit using one strongly-consistent
 * Durable Object per hashed client identifier. Raw IP addresses are never stored.
 */
export async function enforceRateLimit(
  request: Request,
  env: SecurityEnv,
  scope: string,
  maxRequests: number,
  windowMs: number,
): Promise<Response | null> {
  const namespace = env.RATE_LIMITER;
  if (!namespace) {
    return jsonError('Security rate limiter is temporarily unavailable. Please try again shortly.', 503);
  }

  const clientIp = request.headers.get('CF-Connecting-IP');
  if (!clientIp || clientIp.length > 100) {
    return jsonError('Client identity could not be verified. Please try again shortly.', 503);
  }

  try {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(clientIp));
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
    // Fail closed: an unavailable limiter must not silently disable protection.
    return jsonError('Security rate limiter is temporarily unavailable. Please try again shortly.', 503);
  }
}
