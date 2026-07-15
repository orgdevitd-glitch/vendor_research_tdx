import { test, expect } from '@playwright/test';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState, expireSession } from './helpers/auth';
import { startResearch, fillVendorStep } from './helpers/form';
import { ACCESS_CODE } from './helpers/constants';

test.describe('session expiration', () => {
  test('expired session redirects to login and restores route after re-auth', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await clearClientState(page);
    await login(page);
    await startResearch(page);
    await fillVendorStep(page);

    await expireSession(page);
    await page.goto('/research/new?step=scope');
    await expect(page).toHaveURL(/\/login/);

    await page.getByLabel('Код доступа').fill(ACCESS_CODE);
    await page.getByRole('button', { name: 'Войти' }).click();
    await expect(page).toHaveURL(/\/research\/new\?step=scope/);
    monitor.assertClean();
  });

  test('expired session on result URL redirects to login', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await login(page);
    await expireSession(page);
    await page.goto('/research/mock-public-token/result');
    await expect(page).toHaveURL(/\/login/);
    monitor.assertClean();
  });
});
