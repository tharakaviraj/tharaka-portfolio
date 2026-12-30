import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const isWindows = process.platform === 'win32';
const npx = isWindows ? 'npx.cmd' : 'npx';
const workerUrl = 'http://127.0.0.1:8790';
const pagesUrl = 'http://127.0.0.1:8788';

function start(args, cwd = root) {
  const child = spawn(npx, ['--yes', 'wrangler@4', ...args], {
    cwd,
    env: { ...process.env, NO_COLOR: '1', CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  child.output = '';
  const collect = (chunk) => {
    child.output = (child.output + chunk.toString()).slice(-12000);
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  return child;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitFor(url, expectedStatus, child, label) {
  const until = Date.now() + 90_000;
  let lastError = '';
  while (Date.now() < until) {
    if (child.exitCode !== null) {
      throw new Error(label + ' exited early (' + child.exitCode + ').\n' + child.output);
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2500) });
      if (response.status === expectedStatus) return;
      lastError = 'HTTP ' + response.status;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  }
  throw new Error(label + ' did not become ready (' + lastError + ').\n' + child.output);
}

const worker = start(['dev', '--config', 'rate-limiter/wrangler.toml', '--ip', '127.0.0.1', '--port', '8790']);
let pages;
try {
  await waitFor(workerUrl + '/', 404, worker, 'Rate limiter Worker');
  pages = start([
    'pages', 'dev', 'out',
    '--ip', '127.0.0.1',
    '--port', '8788',
    '--do', 'RATE_LIMITER=IpRateLimiter@viraj-portfolio-rate-limiter',
  ]);
  await waitFor(pagesUrl + '/', 200, pages, 'Pages Functions runtime');

  const home = await fetch(pagesUrl + '/');
  assert(home.headers.get('content-security-policy'), 'Live Pages runtime did not apply Content-Security-Policy.');
  assert(home.headers.get('strict-transport-security')?.includes('max-age=31536000'), 'Live Pages runtime did not apply HSTS.');
  assert(home.headers.get('x-content-type-options') === 'nosniff', 'Live Pages runtime did not apply nosniff.');

  const wrongOrigin = await fetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'hello' }] }),
  });
  assert(wrongOrigin.status === 403, 'Chat API must reject cross-origin requests.');

  const oversizedChat = await fetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(12_100) }] }),
  });
  assert(oversizedChat.status === 413, 'Chat API must reject oversized bodies before parsing.');

  const invalidChat = await fetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: '{not-json',
  });
  assert(invalidChat.status === 400, 'Chat API must reject malformed JSON.');

  const clientIp = '192.0.2.' + String((process.pid % 200) + 1);
  for (let index = 1; index <= 8; index += 1) {
    const response = await fetch(pagesUrl + '/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: pagesUrl,
        'CF-Connecting-IP': clientIp,
      },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Return a short greeting.' }] }),
    });
    assert(response.status === 200 || response.status === 503,
      'Chat request ' + index + ' should reach the AI layer (200/503); received ' + response.status + '.');
  }

  const limitedChat = await fetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: pagesUrl,
      'CF-Connecting-IP': clientIp,
    },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'One more request.' }] }),
  });
  assert(limitedChat.status === 429, 'The ninth chat request in one window must be rate limited.');
  assert(Number(limitedChat.headers.get('retry-after')) > 0, 'Rate-limited response must include Retry-After.');

  const wrongLeadOrigin = await fetch(pagesUrl + '/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
    body: JSON.stringify({}),
  });
  assert(wrongLeadOrigin.status === 403, 'Lead API must reject cross-origin requests.');

  const oversizedLead = await fetch(pagesUrl + '/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: JSON.stringify({ message: 'x'.repeat(8_100) }),
  });
  assert(oversizedLead.status === 413, 'Lead API must reject oversized bodies before parsing.');

  const invalidLead = await fetch(pagesUrl + '/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: JSON.stringify({ consent: false }),
  });
  assert(invalidLead.status === 400, 'Lead API must reject unconsented contact requests.');
  console.log('Pages Functions integration: origin checks, bounded JSON parsing, Durable Object rate limit, Retry-After and response headers: PASS');
} catch (error) {
  console.error('Pages Functions integration: FAIL');
  console.error(error instanceof Error ? error.stack : String(error));
  if (pages) console.error('Pages runtime output:\n' + pages.output);
  console.error('Rate limiter Worker output:\n' + worker.output);
  process.exitCode = 1;
} finally {
  if (pages && pages.exitCode === null) pages.kill('SIGTERM');
  if (worker.exitCode === null) worker.kill('SIGTERM');
  await Promise.all([pages, worker].filter(Boolean).map((child) => new Promise((resolveExit) => {
    if (child.exitCode !== null) return resolveExit();
    child.once('exit', resolveExit);
    setTimeout(() => { if (child.exitCode === null) child.kill('SIGKILL'); resolveExit(); }, 5000).unref();
  })));
}
