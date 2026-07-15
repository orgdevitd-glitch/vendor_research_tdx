import { test, expect } from '@playwright/test';
import path from 'node:path';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import { startResearch, fillVendorStep, goToNextStep, fillScopeStep } from './helpers/form';
import { expectNoBlockingOverlay } from './helpers/overlays';
import { SCREENSHOT_DIR } from './helpers/constants';

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mobile home form processing flow', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await clearClientState(page);
    await login(page);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-home.png'), fullPage: true });

    await page.getByRole('button', { name: 'Меню' }).click();
    await expect(page.getByRole('dialog', { name: 'Меню' })).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть меню' }).click();
    await expectNoBlockingOverlay(page);

    await startResearch(page);
    await fillVendorStep(page);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-form.png'), fullPage: true });

    await goToNextStep(page);
    await fillScopeStep(page);

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);

    monitor.assertClean();
  });
});

test.describe('mobile small viewport', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('form steps remain usable', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await clearClientState(page);
    await login(page);
    await startResearch(page);
    await fillVendorStep(page);
    await expect(page.getByRole('button', { name: /Продолжить/i })).toBeVisible();
    monitor.assertClean();
  });
});
