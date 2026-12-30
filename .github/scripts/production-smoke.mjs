import { chromium, firefox, webkit } from 'playwright';
import fs from 'node:fs/promises';

const BASE_URL = process.env.PRODUCTION_URL || 'https://tharaka-portfolio.pages.dev/';
const FORM_ENDPOINT = 'https://formspree.io/f/xyewayje';
const MOBILE_WIDTHS = [360, 390, 430];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function openDeployedSite(page) {
  let lastError = 'No response';
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    try {
      const response = await page.goto(BASE_URL, {
        waitUntil: 'domcontentloaded',
        timeout: 20_000,
      });
      const html = await page.locator('html').evaluate((node) => node.outerHTML);
      if (
        response?.status() === 200 &&
        html.includes('/assets/tailwind.css') &&
        !html.includes('cdn.tailwindcss.com')
      ) {
        const cssUrl = new URL('/assets/tailwind.css', BASE_URL).toString();
        const cssResponse = await page.request.get(cssUrl, { timeout: 20_000 });
        assert(cssResponse.status() === 200, 'Compiled CSS returned HTTP ' + cssResponse.status());
        const css = await cssResponse.text();
        assert(css.includes('@media (min-width:640px)'), 'Small-screen breakpoint missing from production CSS');
        assert(css.includes('@media (min-width:768px)'), 'Tablet breakpoint missing from production CSS');
        assert(css.includes('@media (min-width:1024px)'), 'Desktop breakpoint missing from production CSS');
        console.log('Production deployment ready: HTTP ' + response.status() + ', CSS HTTP ' + cssResponse.status());
        return;
      }
      lastError = 'HTTP ' + (response?.status() ?? 'no response') + ' or deployed HTML/CSS not updated';
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    console.log('Waiting for Cloudflare deployment (' + attempt + '/30): ' + lastError);
    await sleep(10_000);
  }
  throw new Error('Production deployment did not become ready: ' + lastError);
}

async function checkDesktopAndMobile(browserType, firstBrowser = false) {
  const browser = await browserType.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    if (firstBrowser) {
      await openDeployedSite(page);
    } else {
      const response = await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 45_000 });
      assert(response?.status() === 200, browserType.name() + ' desktop page did not return HTTP 200');
      await page.locator('#hero').waitFor({ state: 'visible', timeout: 20_000 });
    }

    assert(await page.locator('#hero h1').isVisible(), browserType.name() + ': hero heading is not visible');
    assert(
      await page.locator('nav[aria-label="Primary Navigation"]').isVisible(),
      browserType.name() + ': desktop navigation is not visible',
    );
    assert(
      !(await page.locator('#mobile-menu-btn').isVisible()),
      browserType.name() + ': mobile menu button should be hidden on desktop',
    );

    for (const width of MOBILE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(150);
      const dimensions = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      assert(
        dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1,
        browserType.name() + ' ' + width + 'px: horizontal overflow (' + JSON.stringify(dimensions) + ')',
      );
      assert(
        await page.locator('#mobile-menu-btn').isVisible(),
        browserType.name() + ' ' + width + 'px: mobile menu button is not visible',
      );
      assert(
        !(await page.locator('nav[aria-label="Primary Navigation"]').isVisible()),
        browserType.name() + ' ' + width + 'px: desktop navigation should be hidden',
      );

      await page.locator('#mobile-menu-btn').click();
      assert(await page.locator('#mobile-menu').isVisible(), browserType.name() + ' ' + width + 'px: mobile menu did not open');
      await page.locator('#mobile-menu a[href="#projects"]').click();
      assert(!(await page.locator('#mobile-menu').isVisible()), browserType.name() + ' ' + width + 'px: mobile menu did not close');

      console.log(browserType.name() + ' responsive viewport ' + width + 'px: PASS');
      if (firstBrowser && width === 390) {
        await fs.mkdir('artifacts', { recursive: true });
        await page.screenshot({ path: 'artifacts/portfolio-mobile-390.png', fullPage: true });
      }
    }

    assert(pageErrors.length === 0, browserType.name() + ' JavaScript page errors: ' + pageErrors.join(' | '));
    console.log(browserType.name() + ' desktop/mobile checks: PASS');
  } finally {
    await browser.close();
  }
}

async function submitOneRealContactTest() {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(BASE_URL + '#contact', { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await page.locator('#contact-form').waitFor({ state: 'visible', timeout: 20_000 });
    await page.locator('#sender-name').fill('AUTOMATED PRODUCTION TEST');
    await page.locator('#sender-email').fill('portfolio-smoke-test@example.com');
    await page.locator('#project-topic').selectOption('AI & Full-Stack');
    await page.locator('#sender-message').fill(
      'AUTOMATED PRODUCTION SMOKE TEST. This is a one-time test submission to verify the live portfolio contact form and Formspree endpoint. No reply is required.',
    );

    const responsePromise = page.waitForResponse(
      (response) => response.url().startsWith(FORM_ENDPOINT) && response.request().method() === 'POST',
      { timeout: 45_000 },
    );
    await page.locator('#submit-contact-btn').click();
    const response = await responsePromise;
    const responseText = await response.text().catch(() => '');
    assert(response.ok(), 'Formspree returned HTTP ' + response.status() + ': ' + responseText.slice(0, 500));

    await page.locator('#form-status-banner').waitFor({ state: 'visible', timeout: 15_000 });
    const statusText = await page.locator('#form-status-banner').innerText();
    assert(statusText.includes('Message delivered'), 'Form UI did not confirm delivery: ' + statusText);
    console.log('Real Formspree submission accepted: HTTP ' + response.status());
    console.log('Contact form status: ' + statusText);
  } finally {
    await browser.close();
  }
}

try {
  await checkDesktopAndMobile(chromium, true);
  await checkDesktopAndMobile(firefox);
  await checkDesktopAndMobile(webkit);
  await submitOneRealContactTest();
  console.log('PRODUCTION SMOKE TEST: PASS');
} catch (error) {
  console.error('PRODUCTION SMOKE TEST: FAIL');
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
}
