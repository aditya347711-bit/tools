import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4179',
    trace: 'on-first-retry',
    launchOptions: {
      args: ['--no-proxy-server']
    }
  },
  webServer: {
    command: 'npx serve out -l tcp://127.0.0.1:4179',
    url: 'http://127.0.0.1:4179',
    reuseExistingServer: false
  }
});
