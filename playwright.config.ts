import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

const E2E_ACCESS_HASH =
  process.env.APP_ACCESS_CODE_HASH ??
  '$argon2id$v=19$m=65536,t=3,p=1$UrNoQKgZ2h/DI7JF0vtePw$p1HcTQzActCBqGORZ5/OeYZzTFkFVW6ZEuID4xddoZ4';

const E2E_PORT = process.env.E2E_PORT ?? '5199';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 120_000,
  expect: { timeout: 15_000 },
  outputDir: 'test-results/playwright',
  use: {
    baseURL: `http://127.0.0.1:${E2E_PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'mobile-small',
      use: {
        viewport: { width: 360, height: 800 },
        userAgent: devices['Pixel 5'].userAgent,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'reduced-motion',
      use: {
        ...devices['Desktop Chrome'],
        reducedMotion: 'reduce',
      },
    },
    {
      name: 'acceptance-video',
      use: {
        ...devices['Desktop Chrome'],
        video: 'on',
      },
      testMatch: /vendor-research-happy-path\.spec\.ts/,
    },
  ],
  webServer: {
    command: `npm run dev:e2e`,
    url: `http://127.0.0.1:${E2E_PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...process.env,
      VITE_PORT: E2E_PORT,
      MOCK_RESEARCH_API: 'true',
      E2E_TEST_MODE: 'true',
      APP_ACCESS_CODE_HASH: E2E_ACCESS_HASH,
      APP_URL: `http://127.0.0.1:${E2E_PORT}`,
      VITE_DEV_HOST: '127.0.0.1',
      SESSION_SECRET: process.env.SESSION_SECRET ?? 'e2e-session-secret-32-chars!!',
      INTERNAL_TASK_SECRET: process.env.INTERNAL_TASK_SECRET ?? 'e2e-internal-secret',
      COOKIE_SECURE: 'false',
      RATE_LIMIT_MAX_ATTEMPTS: '1000',
      VITE_E2E_TEST_MODE: 'true',
      NODE_ENV: 'development',
    },
  },
  globalSetup: path.join(import.meta.dirname, 'tests/e2e/global-setup.ts'),
});
