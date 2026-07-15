import { test, expect } from '@playwright/test';
import path from 'node:path';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import {
  fillFormToReview,
  submitResearch,
  waitForResultUrl,
  openProcessMap,
  closeTopDialog,
  startResearch,
} from './helpers/form';
import { expectPageInteractive, expectNoBlockingOverlay } from './helpers/overlays';
import { SCREENSHOT_DIR } from './helpers/constants';

test.describe('overlay panels', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
    await login(page);
  });

  test('ProcessMapSheet open close and navigate', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await openProcessMap(page);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'process-sheet.png') });
    await page.keyboard.press('Escape');
    await expectNoBlockingOverlay(page);

    await startResearch(page);
    await openProcessMap(page);
    await page.keyboard.press('Escape');
    await expectNoBlockingOverlay(page);
    await expectPageInteractive(page);
    monitor.assertClean();
  });

  test('MethodologySheet on result', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await startResearch(page);
    await fillFormToReview(page);
    await submitResearch(page);
    await waitForResultUrl(page);

    await page.getByRole('button', { name: /О методике/i }).click();
    await expect(page.getByRole('dialog', { name: /О методике/i })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'methodology-sheet.png') });
    await closeTopDialog(page);
    await expectPageInteractive(page);
    monitor.assertClean();
  });

  test('mobile menu does not block page after close', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    const monitor = attachConsoleMonitor(page);
    await page.getByRole('button', { name: 'Меню' }).click();
    await expect(page.getByRole('dialog', { name: 'Меню' })).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть меню' }).click();
    await expectNoBlockingOverlay(page);

    const ok = await page.evaluate(() => {
      const el = document.elementFromPoint(180, 400);
      return el?.closest('main, button, a') != null;
    });
    expect(ok).toBe(true);
    monitor.assertClean();
  });
});
