import { cp, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const build = path.join(root, 'frontend/build');
// Files from earlier builds stay in place: nothing from a previous version is deleted, and a page that a visitor
// still has open keeps working.
for (const name of await readdir(build)) await cp(path.join(build, name), path.join(root, name), { recursive: true });
await cp(path.join(build, 'index.html'), path.join(root, '404.html'));
await writeFile(path.join(root, '.nojekyll'), '');
console.log('Production build copied to the GitHub Pages root. CNAME preserved.');
