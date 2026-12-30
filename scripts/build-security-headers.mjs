import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Generate Cloudflare Pages headers after the Next.js static export.
const outputDir = fileURLToPath(new URL('../out/', import.meta.url));
const inlineHashes = new Set();

async function collectHtml(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      await collectHtml(fullPath);
      continue;
    }
    if (extname(entry.name).toLowerCase() !== '.html') continue;
    const html = await readFile(fullPath, 'utf8');
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/i.test(match[1]) || !match[2]) continue;
      const digest = createHash('sha256').update(match[2], 'utf8').digest('base64');
      inlineHashes.add("'sha256-" + digest + "'");
    }
  }
}
await collectHtml(outputDir);
const scriptSources = ["'self'", ...[...inlineHashes].sort()].join(' ');
const policy = [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "frame-src 'none'",
  "form-action 'self' https://formspree.io mailto:tharaka.viraj7@gmail.com",
  'script-src ' + scriptSources, "script-src-attr 'none'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self' https://formspree.io",
  'upgrade-insecure-requests',
].join('; ');
const headerFile = [
  '/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin',
  '  X-Frame-Options: DENY', '  X-Permitted-Cross-Domain-Policies: none',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  '  Strict-Transport-Security: max-age=31536000; includeSubDomains', '  Content-Security-Policy: ' + policy,
  '', '/', '  Cache-Control: no-cache', '', '/index.html', '  Cache-Control: no-cache',
  '', '/404.html', '  Cache-Control: no-cache', '', '/_next/static/*',
  '  Cache-Control: public, max-age=31536000, immutable', '',
].join('\n');
await writeFile(join(outputDir, '_headers'), headerFile, 'utf8');
console.log('Generated _headers with ' + inlineHashes.size + ' CSP inline-script hash(es).');
