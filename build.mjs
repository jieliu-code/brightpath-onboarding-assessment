import { mkdir, copyFile, readdir, rm } from 'node:fs/promises';

// Only browser-facing files belong in the static output directory.
const assets = ['index.html', 'style.css', 'app.mjs', 'core.mjs'];
await mkdir('dist', { recursive: true });
// Remove stale generated assets before writing the new build.
for (const name of await readdir('dist')) await rm(`dist/${name}`, { recursive: true, force: true });
await Promise.all(assets.map(name => copyFile(name, `dist/${name}`)));
console.log(`Built ${assets.length} static assets in dist/`);
