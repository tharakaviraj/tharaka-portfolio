import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const BASE_URL = process.env.PRODUCTION_URL || "https://tharaka-portfolio.pages.dev/";
const MOBILE_WIDTHS = [360, 390, 430];

async function waitForNewPortfolio(page) {
  let lastError = "No response";
  for (let attempt = 1; attempt <= 18; attempt += 1) {
    try {
      const response = await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 25_000 });
      if (response?.status() === 200) {
        await page.locator("#hero-title").waitFor({ state: "visible", timeout: 8_000 });
        await page.locator(".project-card").first().waitFor({ state: "visible", timeout: 8_000 });
        assert.equal(await page.locator(".project-card").count(), 7);
        console.log("Redesigned portfolio detected: HTTP 200");
        return;
      }
      lastError = "HTTP " + (response?.status() ?? "no response");
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    console.log("Waiting for the new Cloudflare Pages deployment (" + attempt + "/18): " + lastError);
    await new Promise((resolve) => setTimeout(resolve, 10_000));
  }
  throw new Error("The redesigned portfolio is not live yet: " + lastError);
}

async function testBrowser(browserType, firstBrowser = false) {
  const browser = await browserType.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    if (firstBrowser) {
      await waitForNewPortfolio(page);
    } else {
      const response = await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 45_000 });
      assert.equal(response?.status(), 200);
      await page.locator("#hero-title").waitFor({ state: "visible", timeout: 20_000 });
    }

    assert.match(await page.title(), /Tharaka Viraj/i);
    assert.equal(await page.locator("#hero-title").isVisible(), true);
    assert.equal(await page.locator(".project-card").count(), 7);
    assert.equal(await page.locator(".desktop-nav").isVisible(), true);
    assert.equal(await page.getByTestId("mobile-menu-toggle").isVisible(), false);

    await page.getByTestId("filter-ai").click();
    assert.equal(await page.locator(".project-card").count(), 3);
    await page.getByTestId("filter-all").click();
    assert.equal(await page.locator(".project-card").count(), 7);

    await page.getByTestId("open-project-chess-arena-pro").click();
    assert.equal(await page.getByTestId("project-modal-dialog").isVisible(), true);
    await page.keyboard.press("Escape");
    await page.getByTestId("project-modal-dialog").waitFor({ state: "detached", timeout: 5_000 });

    const terminal = page.getByTestId("terminal-input");
    await terminal.fill("help");
    await terminal.press("Enter");
    assert.match(await page.locator(".terminal-result").last().innerText(), /Available commands/i);

    for (const width of MOBILE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(120);
      const dimensions = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth
      }));
      assert.ok(
        dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1,
        browserType.name() + " horizontal overflow at " + width + "px: " + JSON.stringify(dimensions)
      );
      assert.equal(await page.getByTestId("mobile-menu-toggle").isVisible(), true);
      assert.equal(await page.locator(".desktop-nav").isVisible(), false);
      await page.getByTestId("mobile-menu-toggle").click();
      assert.equal(await page.getByTestId("mobile-navigation").isVisible(), true);
      await page.getByTestId("mobile-navigation").locator('a[href="#projects"]').click();
      await page.getByTestId("mobile-navigation").waitFor({ state: "detached", timeout: 5_000 });
      console.log(browserType.name() + " production responsive " + width + "px: PASS");

      if (firstBrowser && width === 390) {
        await fs.mkdir("artifacts", { recursive: true });
        await page.screenshot({ path: "artifacts/portfolio-production-mobile-390.png", fullPage: true });
      }
    }

    assert.deepEqual(pageErrors, [], browserType.name() + " page errors: " + pageErrors.join(" | "));
    console.log(browserType.name() + " production portfolio checks: PASS");
  } finally {
    await browser.close();
  }
}

try {
  await testBrowser(chromium, true);
  await testBrowser(firefox);
  await testBrowser(webkit);
  console.log("PRODUCTION PORTFOLIO SMOKE TEST: PASS");
} catch (error) {
  console.error("PRODUCTION PORTFOLIO SMOKE TEST: FAIL");
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
}
