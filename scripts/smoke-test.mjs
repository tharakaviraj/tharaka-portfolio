import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium, firefox, webkit } from "playwright";

const outputDir = resolve("out");
const screenshotDir = resolve("artifacts");
const headersText = await readFile(resolve(outputDir, "_headers"), "utf8");
const cspLine = headersText.split(/\r?\n/).find((line) => /^\s*Content-Security-Policy:/i.test(line));
assert.ok(cspLine, "Generated Cloudflare _headers must contain a Content-Security-Policy");
const csp = cspLine.replace(/^\s*Content-Security-Policy:\s*/i, "").trim();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || "/", "http://127.0.0.1").pathname);
    let filePath = resolve(outputDir, "." + pathname);
    if (filePath !== outputDir && !filePath.startsWith(outputDir + sep)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    let fileStat;
    try {
      fileStat = await stat(filePath);
    } catch {
      filePath = resolve(outputDir, "." + pathname + "index.html");
      fileStat = await stat(filePath).catch(() => null);
    }

    if (fileStat?.isDirectory()) {
      filePath = resolve(filePath, "index.html");
      fileStat = await stat(filePath).catch(() => null);
    }

    if (!fileStat?.isFile()) {
      response.writeHead(404).end("Not found");
      return;
    }

    const extension = extname(filePath).toLowerCase();
    response.setHeader("Content-Type", mimeTypes[extension] || "application/octet-stream");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

    if (extension === ".html") {
      response.setHeader("Content-Security-Policy", csp);
      response.setHeader("X-Frame-Options", "DENY");
      response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    } else if (pathname.startsWith("/_next/static/")) {
      response.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }

    response.writeHead(200);
    response.end(await readFile(filePath));
  } catch {
    response.writeHead(500).end("Internal server error");
  }
});

await new Promise((resolveStart) => server.listen(4173, "127.0.0.1", resolveStart));
const baseUrl = "http://127.0.0.1:4173";
const formEndpoint = "https://formspree.io/f/xyewayje";

async function testBrowser(browserType, captureScreenshot = false) {
  const browser = await browserType.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    await page.setViewportSize({ width: 1440, height: 960 });
    const pageErrors = [];
    const cspErrors = [];
    const cssResponses = [];
    const failedRequests = [];

    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("response", (response) => {
      if (response.url().includes("/_next/static/css/")) {
        cssResponses.push({ status: response.status(), url: response.url() });
      }
    });
    page.on("requestfailed", (request) => {
      failedRequests.push({ url: request.url(), error: request.failure()?.errorText || "unknown" });
    });
    page.on("console", (message) => {
      if (message.type() === "error" && /content security policy|refused to execute inline script/i.test(message.text())) {
        cspErrors.push(message.text());
      }
    });

    await page.route(formEndpoint, async (route) => {
      const corsHeaders = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Accept",
        "Access-Control-Max-Age": "86400"
      };
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }
      await route.fulfill({
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ ok: true })
      });
    });

    const response = await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 45_000 });
    assert.equal(response?.status(), 200, browserType.name() + ": home page did not return HTTP 200");
    await page.locator("#hero-title").waitFor({ state: "visible", timeout: 20_000 });
    const styleDiagnostics = await page.evaluate(() => ({
      stylesheets: Array.from(document.styleSheets).map((sheet) => {
        let ruleCount = -1;
        try { ruleCount = sheet.cssRules.length; } catch { ruleCount = -2; }
        return { href: sheet.href, disabled: sheet.disabled, ruleCount };
      }),
      headerDisplay: getComputedStyle(document.querySelector(".site-header")).display,
      headerPosition: getComputedStyle(document.querySelector(".site-header")).position
    }));
    console.log(browserType.name() + " stylesheet diagnostics: " + JSON.stringify({ styleDiagnostics, cssResponses, failedRequests }));
    assert.match(await page.title(), /Tharaka Viraj/i);
    assert.equal(await page.locator(".project-card").count(), 7, "All seven project cards should be rendered");
    const desktopMetrics = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      mobileMediaQuery: window.matchMedia("(max-width: 820px)").matches,
      mobileMenuDisplay: getComputedStyle(document.querySelector("[data-testid='mobile-menu-toggle']")).display,
      desktopNavDisplay: getComputedStyle(document.querySelector(".desktop-nav")).display
    }));
    console.log(browserType.name() + " desktop viewport: " + JSON.stringify(desktopMetrics));
    assert.equal(desktopMetrics.mobileMediaQuery, false, browserType.name() + ": desktop viewport unexpectedly matches mobile breakpoint");
    assert.equal(desktopMetrics.mobileMenuDisplay, "none", browserType.name() + ": mobile menu button should be hidden on desktop");
    assert.equal(await page.locator(".desktop-nav").isVisible(), true, "Desktop navigation should be visible");

    const portrait = await page.request.get(baseUrl + "/portrait.png");
    assert.equal(portrait.status(), 200, "Profile portrait should be copied into the static export");

    await page.getByTestId("filter-ai").click();
    await page.waitForFunction(() => document.querySelectorAll(".project-card").length === 3);
    assert.equal(await page.locator(".project-card").count(), 3, "AI filter should show three projects");
    await page.getByTestId("filter-hardware").click();
    await page.waitForFunction(() => document.querySelectorAll(".project-card").length === 2);
    assert.equal(await page.locator(".project-card").count(), 2, "Hardware filter should show two projects");
    await page.getByTestId("filter-all").click();
    await page.waitForFunction(() => document.querySelectorAll(".project-card").length === 7);
    assert.equal(await page.locator(".project-card").count(), 7, "All filter should restore all seven projects");

    await page.getByTestId("open-project-chess-arena-pro").click();
    assert.equal(await page.getByTestId("project-modal-dialog").isVisible(), true, "Case-study modal should open");
    assert.match(await page.locator("#project-modal-title").innerText(), /CHESS ARENA PRO/);
    await page.keyboard.press("Escape");
    await page.getByTestId("project-modal-dialog").waitFor({ state: "detached", timeout: 5_000 });

    const terminal = page.getByTestId("terminal-input");
    await terminal.fill("help");
    await terminal.press("Enter");
    assert.match(await page.locator(".terminal-result").last().innerText(), /Available commands/i);

    await page.getByTestId("theme-toggle").click();
    assert.equal(await page.locator(".site-shell").getAttribute("data-theme"), "emerald");

    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.getByTestId("mobile-menu-toggle").isVisible(), true, "Mobile menu control should appear on mobile");
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    }));
    assert.ok(dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1,
      browserType.name() + ": horizontal overflow at 390px: " + JSON.stringify(dimensions));

    await page.getByTestId("mobile-menu-toggle").click();
    assert.equal(await page.getByTestId("mobile-navigation").isVisible(), true, "Mobile menu should open");
    await page.getByTestId("mobile-navigation").locator('a[href="#projects"]').click();
    await page.getByTestId("mobile-navigation").waitFor({ state: "detached", timeout: 5_000 });

    for (const width of [360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.waitForTimeout(100);
      const size = await page.evaluate(() => ({
        viewport: window.innerWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth
      }));
      assert.ok(size.document <= size.viewport + 1 && size.body <= size.viewport + 1,
        browserType.name() + ": horizontal overflow at " + width + "px: " + JSON.stringify(size));
      console.log(browserType.name() + " responsive " + width + "px: PASS");
      if (captureScreenshot && width === 390) {
        await mkdir(screenshotDir, { recursive: true });
        await page.screenshot({ path: resolve(screenshotDir, "portfolio-mobile-390.png"), fullPage: true });
      }
    }

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.locator('input[name="name"]').fill("Automated UI Test");
    await page.locator('input[name="email"]').fill("ui-test@example.com");
    await page.locator('textarea[name="message"]').fill("Automated local UI test. No real contact request is sent.");
    await page.locator("#contact-submit").click();
    await page.getByTestId("form-status").waitFor({ state: "visible", timeout: 10_000 });
    assert.match(await page.getByTestId("form-status").innerText(), /Message delivered/i);

    assert.deepEqual(pageErrors, [], browserType.name() + " JavaScript errors: " + pageErrors.join(" | "));
    assert.deepEqual(cspErrors, [], browserType.name() + " CSP errors: " + cspErrors.join(" | "));
    console.log(browserType.name() + " desktop, project, terminal, modal, contact and CSP checks: PASS");
  } finally {
    await browser.close();
  }
}

try {
  await testBrowser(chromium, true);
  await testBrowser(firefox);
  await testBrowser(webkit);
  console.log("NEXT.JS PORTFOLIO E2E: PASS");
} finally {
  await new Promise((resolveStop, rejectStop) => server.close((error) => error ? rejectStop(error) : resolveStop()));
}
