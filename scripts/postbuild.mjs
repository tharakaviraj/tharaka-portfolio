import { createHash } from "node:crypto";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const output = resolve(root, "out");
const htmlPath = resolve(output, "index.html");
const portraitSource = resolve(root, "34C122E1-0A37-43BE-945F-F9D04101DC6F.PNG");
const portraitTarget = resolve(output, "portrait.png");

await copyFile(portraitSource, portraitTarget);

const html = await readFile(htmlPath, "utf8");
const inlineScriptHashes = new Set();
const inlineScriptPattern = /<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi;

for (const match of html.matchAll(inlineScriptPattern)) {
  const source = match[1] ?? "";
  if (!source.trim()) continue;
  const digest = createHash("sha256").update(source, "utf8").digest("base64");
  inlineScriptHashes.add("'sha256-" + digest + "'");
}

const scriptSources = ["'self'", ...inlineScriptHashes].join(" ");
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' https://formspree.io mailto:tharaka.viraj7@gmail.com",
  "script-src " + scriptSources,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob:",
  "font-src 'self' https://fonts.gstatic.com data:",
  "connect-src 'self' https://formspree.io",
  "upgrade-insecure-requests"
].join("; ");

const headers = [
  "/*",
  "  X-Content-Type-Options: nosniff",
  "  Referrer-Policy: strict-origin-when-cross-origin",
  "  X-Frame-Options: DENY",
  "  X-Permitted-Cross-Domain-Policies: none",
  "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "  Strict-Transport-Security: max-age=31536000",
  "  Content-Security-Policy: " + contentSecurityPolicy,
  "",
  "/",
  "  Cache-Control: no-cache",
  "",
  "/_next/static/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "",
  "/favicon.svg",
  "  Cache-Control: public, max-age=86400",
  ""
].join("\n");

await writeFile(resolve(output, "_headers"), headers, "utf8");

console.log("Static export hardening complete.");
console.log("Copied profile portrait to out/portrait.png.");
console.log("Generated CSP with " + inlineScriptHashes.size + " inline-script hash(es).");
