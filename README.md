# Tharaka Portfolio

A responsive, static-export Next.js portfolio built with TypeScript, Tailwind CSS, and Framer Motion.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Framer Motion
- Cloudflare Pages static hosting
- Formspree contact form

## Local development

Requires Node.js 22.

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:3000.

## Production build

\`\`\`bash
npm install
npm run typecheck
npm run build
\`\`\`

The static site is generated in \`out/\`. The post-build step copies the existing profile portrait and writes Cloudflare Pages security headers, including a Content Security Policy whose inline script hashes are generated from the exported HTML.

## Cloudflare Pages settings

For the existing \`tharaka-portfolio\` Pages project, use:

- Production branch: \`main\`
- Build command: \`npm install --no-audit --no-fund && npm run build\`
- Build output directory: \`out\`
- Root directory: \`/\`
- Node.js version: \`22\`

The site uses Next.js static export, so the exported files can be served by a static host. Server-only Next.js features are intentionally not used. The contact form continues to submit directly to Formspree.

## Security notes

- API secrets do not belong in this static frontend.
- The contact-form rate limit is a client-side usability guard only; it is not server-side abuse prevention.
- Cloudflare Pages serves the generated \`out/_headers\` file.
- The contact form endpoint and live project links are public browser destinations by design.
