import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { access, readdir, stat, readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const outDir = resolve('out');
const mimeTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
function assert(condition, message) { if (!condition) throw new Error(message); }

await access(resolve(outDir, 'index.html'));
const headerText = await readFile(resolve(outDir, '_headers'), 'utf8');
for (const required of [
  'X-Content-Type-Options: nosniff',
  'X-Frame-Options: DENY',
  'Referrer-Policy: strict-origin-when-cross-origin',
  'Strict-Transport-Security: max-age=31536000; includeSubDomains',
  'Permissions-Policy:',
]) {
  assert(headerText.includes(required), 'Missing security header directive: ' + required);
}
assert(!headerText.includes('Content-Security-Policy:'), 'Large CSP must not be emitted through the limited Pages _headers file.');
for (const line of headerText.split('\n')) {
  assert(line.length <= 2000, 'A Cloudflare Pages _headers line exceeds the 2,000-character limit.');
}

const policyModule = await readFile(resolve('functions/_shared/csp-policy.ts'), 'utf8');
const policyMatch = policyModule.match(/^export const CONTENT_SECURITY_POLICY = (".*");$/m);
assert(policyMatch, 'Generated runtime CSP policy module is missing or invalid.');
const cspPolicy = JSON.parse(policyMatch[1]);
for (const directive of [
  "default-src 'self'", "base-uri 'self'", "object-src 'none'",
  "frame-ancestors 'none'", "frame-src 'none'", "script-src-attr 'none'",
]) {
  assert(cspPolicy.includes(directive), 'Missing CSP directive: ' + directive);
}
assert(!cspPolicy.includes("'unsafe-eval'"), 'CSP must not enable unsafe-eval.');
const scriptSourceDirective = cspPolicy.split(';').find((part) => part.trim().startsWith('script-src ')) ?? '';
assert(!scriptSourceDirective.includes('*'), 'CSP script-src must not allow wildcard sources.');

const expectedInlineHashes = new Set();
async function collectInlineScriptHashes(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await collectInlineScriptHashes(fullPath);
      continue;
    }
    if (extname(entry.name).toLowerCase() !== '.html') continue;
    const html = await readFile(fullPath, 'utf8');
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/i.test(match[1]) || !match[2]) continue;
      expectedInlineHashes.add("'sha256-" + createHash('sha256').update(match[2], 'utf8').digest('base64') + "'");
    }
  }
}
await collectInlineScriptHashes(outDir);
for (const hash of expectedInlineHashes) {
  assert(scriptSourceDirective.includes(hash), 'CSP does not authorize an emitted inline script hash: ' + hash);
}
assert(expectedInlineHashes.size > 0, 'Expected inline scripts were not found in the static export.');
const staticHtml = await readFile(resolve(outDir, 'index.html'), 'utf8');

const ignoredFiles = ['.env', '.env.local', '.env.production', '.dev.vars', '.dev.vars.local'];
const ignoredOutput = execFileSync('git', ['check-ignore', '--no-index', ...ignoredFiles], { encoding: 'utf8' }).trim().split(/\r?\n/);
for (const file of ignoredFiles) {
  assert(ignoredOutput.includes(file), 'Secret-bearing local file is not ignored by git: ' + file);
}
for (const example of ['.env.example', '.dev.vars.example']) {
  const result = spawnSync('git', ['check-ignore', '--no-index', example], { encoding: 'utf8' });
  assert(result.status !== 0, 'Safe example template must remain committable: ' + example);
}

assert(staticHtml.includes('name="_gotcha"'), 'Formspree honeypot field is missing from the static page.');
assert(staticHtml.includes('https://formspree.io/f/xyewayje'), 'Contact form endpoint is missing from the static page.');

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || '/', 'http://127.0.0.1').pathname);
    const requested = resolve(outDir, '.' + pathname);
    if (requested !== outDir && !requested.startsWith(outDir + sep)) { response.writeHead(403).end('Forbidden'); return; }
    let filePath = requested;
    try {
      const info = await stat(filePath);
      if (info.isDirectory()) {
        const indexFile = resolve(filePath, 'index.html');
        try { await access(indexFile); filePath = indexFile; }
        catch {
          const htmlRoute = filePath + '.html';
          try { await access(htmlRoute); filePath = htmlRoute; }
          catch { filePath = resolve(outDir, '404.html'); }
        }
      }
    } catch {
      const htmlRoute = filePath + '.html';
      try { await access(htmlRoute); filePath = htmlRoute; }
      catch { filePath = resolve(outDir, '404.html'); }
    }
    const contentType = mimeTypes[extname(filePath)] || 'application/octet-stream';
    response.setHeader('Content-Type', contentType);
    // This fixture is plain HTTP. The production CSP includes upgrade-insecure-requests,
    // which would upgrade local test scripts to HTTPS and create a false WebKit failure.
    // The Pages runtime integration test verifies the real CSP response header separately.
    createReadStream(filePath).on('error', () => response.writeHead(404).end()).pipe(response);
  } catch { response.writeHead(400).end('Bad request'); }
});
await new Promise((resolveListen, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolveListen); });
const address = server.address();
const baseUrl = 'http://127.0.0.1:' + address.port;

async function browserChecks(browserType) {
  const browser = await browserType.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(baseUrl + '?utm_source=chatgpt.com&utm_medium=referral&keep=1#about', { waitUntil: 'domcontentloaded' });
    assert(response?.status() === 200, browserType.name() + ': homepage did not return HTTP 200');
    await page.waitForFunction(() => {
      const current = new URL(window.location.href);
      return ![...current.searchParams.keys()].some((key) => key.toLowerCase().startsWith('utm_'));
    });
    const cleanedUrl = new URL(page.url());
    assert(cleanedUrl.searchParams.get('keep') === '1' && cleanedUrl.hash === '#about', browserType.name() + ': URL cleanup should preserve unrelated parameters and section anchors');
    assert((await page.title()).includes('Tharaka Viraj'), browserType.name() + ': page title is missing');
    assert(await page.locator('#hero-title').isVisible(), browserType.name() + ': hero heading is not visible');
    assert(await page.locator('#desktop-nav').isVisible(), browserType.name() + ': desktop navigation is not visible');
    assert(await page.locator('#mobile-menu-button').isHidden(), browserType.name() + ': mobile menu button should be hidden on desktop');
    assert(await page.locator('#projects').isVisible(), browserType.name() + ': projects section is missing');
    const whatsappButton = page.locator('[data-testid="whatsapp-contact-link"]');
    assert(await whatsappButton.isVisible(), browserType.name() + ': direct WhatsApp button is missing');
    assert((await whatsappButton.getAttribute('href')) === 'https://wa.me/94754913401?text=Hi%20Tharaka%2C%20I%20found%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project.', browserType.name() + ': WhatsApp button URL is incorrect');
    assert((await page.locator('[data-testid="whatsapp-number"]').innerText()) === '+94 75 491 3401', browserType.name() + ': displayed WhatsApp number is incorrect');
    assert((await whatsappButton.getAttribute('target')) === '_blank' && (await whatsappButton.getAttribute('rel'))?.includes('noopener'), browserType.name() + ': WhatsApp chat should open safely in a new tab');
    const heroPhoto = page.locator('[data-hero-photo]');
    assert(await heroPhoto.count() === 1, browserType.name() + ': static hero photo stage is missing');
    assert(await heroPhoto.locator('img[alt="Portrait of Tharaka Viraj Chathuranga"]').isVisible(), browserType.name() + ': profile photo is not visible');
    assert(await heroPhoto.locator('.hero-3d-orbit, .hero-3d-cube, .hero-3d-chip, .hero-3d-star').count() === 0, browserType.name() + ': decorative animation still surrounds the profile photo');
    const heroBounds = await heroPhoto.boundingBox();
    assert(Boolean(heroBounds && heroBounds.width > 250 && heroBounds.height > 400), browserType.name() + ': portrait stage dimensions are invalid');

    const ambientScene = page.locator('[data-ambient-3d]');
    assert(await ambientScene.count() === 1, browserType.name() + ': full-page 3D background is missing');
    assert(await ambientScene.locator('.ambient-3d-ring').count() === 3, browserType.name() + ': full-page 3D background rings are missing');
    assert(await ambientScene.locator('.ambient-3d-panel').count() === 2, browserType.name() + ': full-page floating HUD panels are missing');
    await page.mouse.move(1100, 240);
    await page.waitForFunction(() => {
      const value = getComputedStyle(document.querySelector('[data-ambient-3d]')).getPropertyValue('--ambient-x');
      return Number.parseFloat(value) > 70;
    }, null, { timeout: 3000 });
    const pointerGlow = await ambientScene.evaluate((element) => getComputedStyle(element).getPropertyValue('--ambient-x').trim());
    assert(Number.parseFloat(pointerGlow) > 70, browserType.name() + ': page-wide 3D background did not react to pointer movement');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const reducedMotionName = await ambientScene.locator('.ambient-3d-ring--one').evaluate((element) => getComputedStyle(element).animationName);
    assert(reducedMotionName === 'none', browserType.name() + ': full-page reduced-motion preference was not respected');
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    for (const width of [360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(100);
      const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
      assert(dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1, browserType.name() + ' ' + width + 'px horizontal overflow: ' + JSON.stringify(dimensions));
      assert(await page.locator('#mobile-menu-button').isVisible(), browserType.name() + ' mobile menu button is not visible');
      assert(await page.locator('#desktop-nav').isHidden(), browserType.name() + ' desktop navigation should be hidden');
      await page.locator('#mobile-menu-button').click();
      assert(await page.locator('#mobile-menu').isVisible(), browserType.name() + ' mobile menu did not open');
      await page.locator('#mobile-menu a[href="#projects"]').click();
      await page.locator('#mobile-menu').waitFor({ state: 'detached' });
      console.log(browserType.name() + ' responsive width ' + width + 'px: PASS');
    }

    await page.locator('#filter-ai-fullstack').click();
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="project-card"]').length === 3, null, { timeout: 5000 });
    await page.locator('[data-project-open="chess-arena-pro"]').click();
    assert(await page.locator('#project-dialog').isVisible(), browserType.name() + ': project details dialog did not open');
    assert((await page.locator('#project-dialog-title').innerText()).includes('CHESS ARENA PRO'), browserType.name() + ': project detail title is wrong');
    await page.locator('#project-dialog-close').click();
    await page.locator('#project-dialog').waitFor({ state: 'detached' });

    let chatbotLeadPayload = null;
    await page.route('**/api/lead', async (route) => {
      chatbotLeadPayload = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, whatsappUrl: 'https://wa.me/94754913401?text=mock-contact-request' }),
      });
    });
    const chatbot = page.locator('[data-testid="ai-chatbot"]');
    await chatbot.getByRole('button', { name: 'Open VIRAJ AI chat' }).click();
    await chatbot.getByRole('textbox', { name: 'Your message' }).fill('oyata puluwanda eyata emalle ekak haei whtsapp ekak hari danna mata websit ekak hdaganna one');
    await chatbot.getByRole('button', { name: 'Send message' }).click();
    const chatbotLeadForm = chatbot.locator('[data-testid="chatbot-contact-form"]');
    await chatbotLeadForm.waitFor({ state: 'visible', timeout: 5000 });
    await chatbotLeadForm.getByLabel('Your name').fill('Chatbot Browser Test');
    await chatbotLeadForm.getByLabel('Email address').fill('chatbot-test@example.com');
    await chatbotLeadForm.getByLabel('WhatsApp number (include country code)').fill('+94 77 123 4567');
    await chatbotLeadForm.getByLabel('What do you need?').selectOption('Website development');
    await chatbotLeadForm.getByLabel('Your message / project details').fill('I would like a photography portfolio website.');
    await chatbotLeadForm.getByRole('checkbox').check();
    await chatbotLeadForm.getByRole('button', { name: 'Send contact request' }).click();
    await chatbotLeadForm.getByText('Your contact request was emailed to Tharaka successfully.').waitFor({ state: 'visible', timeout: 5000 });
    assert(chatbotLeadPayload?.name === 'Chatbot Browser Test', browserType.name() + ': chatbot contact request did not include the customer name');
    assert(chatbotLeadPayload?.email === 'chatbot-test@example.com', browserType.name() + ': chatbot contact request did not include the customer email');
    assert(chatbotLeadPayload?.whatsapp === '+94 77 123 4567', browserType.name() + ': chatbot contact request did not include the customer WhatsApp number');
    assert(chatbotLeadPayload?.consent === true, browserType.name() + ': chatbot contact request did not include consent');
    assert(await chatbotLeadForm.getByRole('link', { name: 'Open WhatsApp and send the same details' }).isVisible(), browserType.name() + ': WhatsApp handoff link is missing');
    console.log(browserType.name() + ' chatbot contact request and WhatsApp handoff (mocked endpoint): PASS');

    const routeChecks = [
      ['/explore', 'Explore the engineering workspace'],
      ['/case-studies', 'Project case studies'],
      ['/resume', 'Technical resume'],
      ['/blog', 'Tech blog & build logs'],
      ['/status', 'Live system status'],
      ['/achievements', 'Achievements & verified credentials'],
      ['/blog/static-site-security-baseline', 'A practical security baseline'],
      ['/blog/local-ai-ollama-qwen', 'Running local AI workflows'],
      ['/blog/isolated-cybersecurity-lab', 'Building an isolated cybersecurity practice lab'],
    ];
    for (const [path, expectedHeading] of routeChecks) {
      const routeResponse = await page.goto(baseUrl + path, { waitUntil: 'domcontentloaded' });
      assert(routeResponse?.status() === 200, browserType.name() + ': ' + path + ' did not return HTTP 200');
      const heading = await page.locator('h1').innerText();
      assert(heading.toLowerCase().includes(expectedHeading.toLowerCase()), browserType.name() + ': unexpected heading for ' + path + ': ' + heading);
    }
    await page.goto(baseUrl + '/case-studies', { waitUntil: 'domcontentloaded' });
    assert(await page.locator('article').count() >= 3, browserType.name() + ': project case study cards are missing');
    await page.goto(baseUrl + '/resume', { waitUntil: 'domcontentloaded' });
    assert(await page.locator('#resume-print-area').count() === 1, browserType.name() + ': printable resume document is missing');
    await page.evaluate(() => { window.__portfolioPrintTest = false; window.print = () => { window.__portfolioPrintTest = true; }; });
    await page.locator('#resume-print-button').click();
    assert(await page.evaluate(() => window.__portfolioPrintTest === true), browserType.name() + ': resume print button did not invoke browser print');
    await page.goto(baseUrl + '/blog', { waitUntil: 'domcontentloaded' });
    assert(await page.locator('a[href^="/blog/"]').count() >= 3, browserType.name() + ': blog article links are missing');
    await page.goto(baseUrl + '/status', { waitUntil: 'domcontentloaded' });
    assert(await page.locator('#status-dashboard').isVisible(), browserType.name() + ': live status dashboard is missing');
    await page.goto(baseUrl + '/achievements', { waitUntil: 'domcontentloaded' });
    assert((await page.locator('body').innerText()).includes('No certificate has been published in this portfolio yet.'), browserType.name() + ': certificate verification placeholder is missing');
    await page.goto(baseUrl + '/explore', { waitUntil: 'domcontentloaded' });
    assert(await page.locator('a[href="/case-studies"], a[href="/resume"], a[href="/blog"], a[href="/status"], a[href="/achievements"]').count() >= 5, browserType.name() + ': Explore hub does not link to all five new modules');
    console.log(browserType.name() + ' new portfolio routes, case studies, resume print, blog, status and achievements: PASS');

    assert(errors.length === 0, browserType.name() + ' JavaScript errors: ' + errors.join(' | '));
    console.log(browserType.name() + ' desktop, menu, projects and dialog: PASS');
  } finally { await browser.close(); }
}

try {
  await browserChecks(chromium);
  await browserChecks(firefox);
  await browserChecks(webkit);

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    let formRequestCount = 0;
    await page.route('https://formspree.io/f/xyewayje', async (route) => {
      formRequestCount += 1;
      if (formRequestCount === 1) {
        await route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'rate limit' }) });
        return;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
    });
    await page.goto(baseUrl + '#contact', { waitUntil: 'domcontentloaded' });

    await page.locator('#sender-name').fill('Portfolio Browser Test');
    await page.locator('#sender-email').fill('browser-test@example.com');
    await page.locator('#sender-message').fill('A local browser test for the contact form. No message is sent to the live endpoint.');
    const honeypot = page.locator('#form-website');
    assert(await honeypot.isHidden(), 'Formspree honeypot field must remain hidden from visitors.');
    assert((await honeypot.getAttribute('name')) === '_gotcha', 'Formspree honeypot field name is incorrect.');

    await page.locator('#sender-name').fill('Portfolio Browser Test');
    await page.locator('#sender-email').fill('browser-test@example.com');
    await page.locator('#sender-message').fill('A local browser test for Formspree rate limiting. No message is sent to the live endpoint.');
    await page.locator('#submit-contact-btn').click();
    await page.locator('#form-status-banner').filter({ hasText: 'Too many messages were sent recently' }).waitFor({ state: 'visible', timeout: 10000 });
    assert(formRequestCount === 1, 'Formspree 429 response was not handled.');

    await page.locator('#submit-contact-btn').click();
    await page.locator('#form-status-banner').filter({ hasText: 'Message delivered' }).waitFor({ state: 'visible', timeout: 10000 });
    assert(formRequestCount === 2, 'Contact form did not retry after the mocked rate-limit response.');
    console.log('Contact form honeypot presence, rate-limit handling and success UI (mocked endpoint): PASS');
  } finally { await browser.close(); }

  console.log('PORTFOLIO STATIC BUILD & BROWSER TESTS: PASS');
} catch (error) {
  console.error('PORTFOLIO STATIC BUILD & BROWSER TESTS: FAIL');
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
} finally {
  await new Promise((resolveClose) => server.close(resolveClose));
}
