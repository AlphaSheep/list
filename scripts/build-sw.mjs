import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const assets = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  .map(entry => relative(fileURLToPath(dist), join(entry.parentPath, entry.name))
    .split(sep).map(encodeURIComponent).join('/'))
  .sort();

const source = await readFile(new URL('./sw.js', import.meta.url), 'utf8');
const hash = createHash('sha256').update(source);
for (const file of assets) hash.update(file).update(await readFile(new URL(file, dist)));

await writeFile(new URL('sw.js', dist),
  `const version = ${JSON.stringify(hash.digest('hex').slice(0, 16))};\n` +
  `const assets = ${JSON.stringify(assets.map(file => './' + file))};\n\n` +
  source,
);
