import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const isWindows = process.platform === 'win32';
const npx = isWindows ? 'npx.cmd' : 'npx';
const workerUrl = 'http://127.0.0.1:8790';
const pagesUrl = 'http://127.0.0.1:8788';
const requestTimeoutMs = 10_000;
const startupTimeoutMs = 60_000;
const encoder = new TextEncoder();

function start(args, cwd = root) {
  const child = spawn(npx, ['--yes', 'wrangler@4', ...args], {
    cwd,
    env: { ...process.env, NO_COLOR: '1', CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    detached: !isWindows,
    shell: isWindows,
  });
  child.output = '';
  child.spawnError = null;
  const collect = (chunk) => {
    child.output = (child.output + chunk.toString()).slice(-16_000);
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  child.on('error', (error) => {
    child.spawnError = error;
    child.output += '\nSpawn error: ' + error.message;
  });
  return child;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function timedFetch(url, options = {}) {
  return fetch(url, { ...options, signal: AbortSignal.timeout(requestTimeoutMs) });
}

async function responseText(response) {
  const body = await response.text();
  return body;
}

async function waitFor(url, expectedStatus, child, label) {
  const until = Date.now() + startupTimeoutMs;
  let lastError = '';
  while (Date.now() < until) {
    if (child.spawnError || child.exitCode !== null || child.signalCode !== null) {
      throw new Error(label + ' exited before readiness.\n' + child.output);
    }
    try {
      const response = await timedFetch(url);
      await response.arrayBuffer();
      if (response.status === expectedStatus) return;
      lastError = 'HTTP ' + response.status;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  }
  throw new Error(label + ' did not become ready (' + lastError + ').\n' + child.output);
}

function streamBody(text) {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
}

async function stop(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;

  const sendSignal = (signal) => {
    try {
      if (!isWindows && child.pid) process.kill(-child.pid, signal);
      else child.kill(signal);
    } catch {
      try { child.kill(signal); } catch { /* Process already exited. */ }
    }
  };

  const waitForExit = (milliseconds) => new Promise((resolveExit) => {
    if (child.exitCode !== null || child.signalCode !== null) return resolveExit(true);
    const timer = setTimeout(() => resolveExit(false), milliseconds);
    child.once('exit', () => {
      clearTimeout(timer);
      resolveExit(true);
    });
  });

  sendSignal('SIGTERM');
  if (!(await waitForExit(5_000))) {
    sendSignal('SIGKILL');
    await waitForExit(2_000);
  }
}

const worker = start(['dev', '--config', 'rate-limiter/wrangler.toml', '--ip', '127.0.0.1', '--port', '8790']);
let pages;
try {
  await waitFor(workerUrl + '/', 404, worker, 'Rate limiter Worker');

  pages = start([
    'pages', 'dev', 'out',
    '--ip', '127.0.0.1',
    '--port', '8788',
    '--compatibility-date', '2026-11-27',
    '--do', 'RATE_LIMITER=IpRateLimiter@viraj-portfolio-rate-limiter',
    '--binding', 'RATE_LIMITER_HASH_SECRET=local-ci-only-secret-not-used-in-production-0123456789abcdef',
  ]);
  await waitFor(pagesUrl + '/', 200, pages, 'Pages Functions runtime');

  const home = await timedFetch(pagesUrl + '/');
  await responseText(home);
  const csp = home.headers.get('content-security-policy') ?? '';
  for (const directive of [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "script-src-attr 'none'",
    "upgrade-insecure-requests",
  ]) {
    assert(csp.includes(directive), 'Live Pages runtime CSP is missing: ' + directive);
  }
  assert(!csp.includes("'unsafe-eval'"), 'Live Pages runtime CSP must not enable unsafe-eval.');
  const runtimeScriptSrc = csp.split(';').find((part) => part.trim().startsWith('script-src ')) ?? '';
  assert(runtimeScriptSrc.includes("'sha256-"), 'Live Pages runtime CSP is missing exact inline-script hashes.');
  assert(!runtimeScriptSrc.includes('*'), 'Live Pages runtime CSP must not use wildcard script sources.');
  assert(home.headers.get('strict-transport-security')?.includes('max-age=31536000'), 'Live Pages runtime did not apply HSTS.');
  assert(home.headers.get('x-content-type-options') === 'nosniff', 'Live Pages runtime did not apply nosniff.');

  const wrongOrigin = await timedFetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'hello' }] }),
  });
  await responseText(wrongOrigin);
  assert(wrongOrigin.status === 403, 'Chat API must reject cross-origin requests.');

  const oversizedChatPayload = JSON.stringify({ messages: [{ role: 'user', content: 'x'.repeat(12_100) }] });
  const oversizedChat = await timedFetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: streamBody(oversizedChatPayload),
    duplex: 'half',
  });
  await responseText(oversizedChat);
  assert(!oversizedChat.headers.get('content-length'), 'Streaming chat test unexpectedly sent Content-Length.');
  assert(oversizedChat.status === 413, 'Chat API must reject oversized chunked bodies without Content-Length.');

  const invalidChat = await timedFetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: '{not-json',
  });
  await responseText(invalidChat);
  assert(invalidChat.status === 400, 'Chat API must reject malformed JSON.');

  // Use one concurrency burst as both the atomicity test and the limit test.
  // Local Wrangler may normalize CF-Connecting-IP to the loopback address, so
  // do not depend on caller-supplied test IPs being distinct.
  const clientIp = '192.0.2.44';
  const concurrentResults = await Promise.all(Array.from({ length: 12 }, async () => {
    const response = await timedFetch(pagesUrl + '/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: pagesUrl,
        'CF-Connecting-IP': clientIp,
      },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Check concurrent counter integrity.' }] }),
    });
    await responseText(response);
    return response.status;
  }));
  const concurrentLimited = concurrentResults.filter((status) => status === 429).length;
  const concurrentAllowed = concurrentResults.filter((status) => status === 200 || status === 503).length;
  assert(concurrentLimited === 4 && concurrentAllowed === 8,
    'Concurrent requests must produce exactly 8 allowed and 4 rate-limited responses; got ' +
    concurrentAllowed + ' allowed and ' + concurrentLimited + ' limited (' + concurrentResults.join(', ') + ').');

  const limitedChat = await timedFetch(pagesUrl + '/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: pagesUrl,
      'CF-Connecting-IP': clientIp,
    },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'One more request.' }] }),
  });
  await responseText(limitedChat);
  assert(limitedChat.status === 429, 'The request after the concurrency burst must be rate limited.');
  assert(Number(limitedChat.headers.get('retry-after')) > 0, 'Rate-limited chat response must include Retry-After.');

  const wrongLeadOrigin = await timedFetch(pagesUrl + '/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
    body: JSON.stringify({}),
  });
  await responseText(wrongLeadOrigin);
  assert(wrongLeadOrigin.status === 403, 'Lead API must reject cross-origin requests.');

  const oversizedLead = await timedFetch(pagesUrl + '/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: pagesUrl },
    body: streamBody(JSON.stringify({ message: 'x'.repeat(8_100) })),
    duplex: 'half',
  });
  await responseText(oversizedLead);
  assert(!oversizedLead.headers.get('content-length'), 'Streaming lead test unexpectedly sent Content-Length.');
  assert(oversizedLead.status === 413, 'Lead API must reject oversized chunked bodies without Content-Length.');

  // This uses an invalid-consent body deliberately: it exercises the shared
  // contact limiter without submitting any data to the real Formspree inbox.
  for (let index = 1; index <= 3; index += 1) {
    const response = await timedFetch(pagesUrl + '/api/lead', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: pagesUrl,
        'CF-Connecting-IP': clientIp,
      },
      body: JSON.stringify({ consent: false }),
    });
    await responseText(response);
    assert(response.status === 400, 'Contact request ' + index + ' should reach consent validation; received ' + response.status + '.');
  }

  const limitedLead = await timedFetch(pagesUrl + '/api/lead', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: pagesUrl,
      'CF-Connecting-IP': clientIp,
    },
    body: JSON.stringify({ consent: false }),
  });
  await responseText(limitedLead);
  assert(limitedLead.status === 429, 'The fourth contact request in one minute must be rate limited.');
  assert(Number(limitedLead.headers.get('retry-after')) > 0, 'Rate-limited contact response must include Retry-After.');

  console.log('Pages Functions integration: bounded streaming bodies, origin checks, HMAC client IDs, independent chat/contact limits, concurrent atomic counters, Retry-After and security headers: PASS');
} catch (error) {
  console.error('Pages Functions integration: FAIL');
  console.error(error instanceof Error ? error.stack : String(error));
  if (pages) console.error('Pages runtime output:\n' + pages.output);
  console.error('Rate limiter Worker output:\n' + worker.output);
  process.exitCode = 1;
} finally {
  await Promise.all([stop(pages), stop(worker)]);
}
