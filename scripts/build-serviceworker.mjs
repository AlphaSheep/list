import { createHash } from 'node:crypto';
import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const assets = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile()
    && entry.name !== 'serviceworker.js'
    && !/^app-shell-[a-f0-9]{16}\.html$/.test(entry.name))
  .map(entry => relative(fileURLToPath(dist), join(entry.parentPath, entry.name))
    .split(sep).map(encodeURIComponent).join('/'))
  .sort();

const source = await readFile(new URL('./serviceworker.js', import.meta.url), 'utf8');
const hash = createHash('sha256').update(source);
for (const file of assets) hash.update(file).update(await readFile(new URL(file, dist)));

// Keep the offline page tied to the build that supplied its scripts and styles.
const version = hash.digest('hex').slice(0, 16);
const appShell = `./app-shell-${version}.html`;
await copyFile(new URL('index.html', dist), new URL(appShell, dist));
const precache = [appShell, ...assets.filter(file => file !== 'index.html').map(file => './' + file)];

await writeFile(new URL('serviceworker.js', dist),
  `const version = ${JSON.stringify(version)};\n` +
  `const appShell = ${JSON.stringify(appShell)};\n` +
  `const assets = ${JSON.stringify(precache)};\n\n` +
  source,
);
