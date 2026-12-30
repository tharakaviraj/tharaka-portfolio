import { cp, readdir, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const source = resolve('out');
const destination = process.cwd();
await access(resolve(source, 'index.html'));
for (const entry of await readdir(source, { withFileTypes: true })) {
  if (entry.name === '.DS_Store') continue;
  await cp(join(source, entry.name), join(destination, entry.name), { recursive: true, force: true });
}
console.log('Copied the static Next.js export from out/ to the Cloudflare Pages document root.');
