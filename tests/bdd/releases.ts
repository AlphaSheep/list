import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { test, type Page } from '@playwright/test';
import { preview } from 'vite';

// Playwright routing disables the HTTP cache. Serve each scenario's builds on a real origin.
export async function openFirstRelease(page: Page) {
  const outDir = test.info().outputPath('dist');
  cpSync('dist', outDir, { recursive: true });
  const server = await preview({
    configFile: false,
    appType: 'mpa',
    build: { outDir },
    preview: { host: '127.0.0.1', port: 0, headers: { 'Cache-Control': 'public, max-age=600' } },
  });
  page.context().once('close', () => server.close());
  await page.goto(server.resolvedUrls!.local[0]);
}

export async function publishUpdate(page: Page, release: 'complete' | 'missing icon') {
  const context = page.context();
  await context.setOffline(true);

  const installation = await page.evaluateHandle(async () => {
    const registration = await navigator.serviceWorker.ready;
    const result = new Promise<string>(resolve => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing!;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' || worker.state === 'redundant') resolve(worker.state);
        });
      }, { once: true });
    });
    return { result };
  });

  const info = test.info();
  const index = info.outputPath('dist/index.html');
  const manifest = info.outputPath('dist/manifest.webmanifest');
  writeFileSync(index, readFileSync(index, 'utf8').replace('<title>List', '<title>List Plus'));
  const metadata = JSON.parse(readFileSync(manifest, 'utf8'));
  writeFileSync(manifest, JSON.stringify({ ...metadata, name: 'List Plus' }));
  cpSync('scripts', info.outputPath('scripts'), { recursive: true });
  execFileSync(process.execPath, ['scripts/build-serviceworker.mjs'], { cwd: info.outputDir });
  if (release === 'missing icon') unlinkSync(info.outputPath('dist', metadata.icons[0].src));

  // Let the running app discover the release when the connection comes back.
  await context.setOffline(false);
  return installation.evaluate(({ result }) => result);
}
