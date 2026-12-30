import { CONTENT_SECURITY_POLICY } from './_shared/csp-policy';

interface PagesMiddlewareContext {
  next: () => Promise<Response>;
}

/**
 * Apply the complete CSP at the Pages runtime layer. The static Pages header
 * rules have a 2,000-character per-line limit, while exact inline-script hashes
 * can exceed it. Keep the complete policy without weakening or truncating it.
 */
export const onRequest = async ({ next }: PagesMiddlewareContext): Promise<Response> => {
  const response = await next();
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('text/html')) return response;
  const headers = new Headers(response.headers);
  headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};
