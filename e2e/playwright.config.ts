import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  workers: 1, 
  globalSetup: './global-setup.ts',
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5110',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
  webServer: [
    {
      command: 'yarn dev:server',
      port: 3001,
      cwd: '..',
      reuseExistingServer: true,
      timeout: 30000,
    },
    {
      command: 'yarn dev:client',
      port: 5110,
      cwd: '..',
      reuseExistingServer: true,
      timeout: 30000,
    },
  ],
});
