import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30000,
  workers: 4,
  use: { baseURL: 'http://localhost:4322', ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run build && npx astro preview --port 4322 --ignore-lock', port: 4322, reuseExistingServer: true, timeout: 180000 },
});
