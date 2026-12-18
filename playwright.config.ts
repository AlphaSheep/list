import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: 'tests/bdd/*.feature',
  steps: 'tests/bdd/steps.ts',
});

export default defineConfig({
  testDir,
  fullyParallel: true,
  workers: 2,
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'mobile-light', use: { ...devices['iPhone 13'], browserName: 'chromium', colorScheme: 'light' } },
    { name: 'small-mobile-dark', use: {
      ...devices['Pixel 7'],
      viewport: { width: 320, height: 568 },
      colorScheme: 'dark',
    } },
  ],
  webServer: {
    command: 'pnpm run preview --host localhost --port 4173 --strictPort',
    url: 'http://localhost:4173',
  },
});
