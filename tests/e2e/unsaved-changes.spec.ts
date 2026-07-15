import { test, expect } from '@playwright/test';
import path from 'node:path';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import { startResearch, fillVendorStep } from './helpers/form';
import { expectPageInteractive, expectNoBlockingOverlay } from './helpers/overlays';
import { SCREENSHOT_DIR } from './helpers/constants';

test.describe('unsaved changes dialog', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
    await login(page);
    await startResearch(page);
    await fillVendorStep(page);
  });

  test('cancel keeps form and clears overlay', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await page.locator('a[href="/"]').click();
    await expect(page.getByRole('dialog', { name: /Выйти из анализа/i })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'leave-dialog.png') });

    await page.getByRole('button', { name: 'Остаться' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/step=vendor/);
    await expect(page.getByLabel(/Название вендора/i)).toBeEnabled();
    await expectPageInteractive(page);
    monitor.assertClean();
  });

  test('confirm exits to home and draft persists', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await page.getByRole('button', { name: 'На главную' }).click();
    await page.getByRole('button', { name: 'Выйти на главную' }).click();
    await expect(page).toHaveURL('/');

    await page.getByRole('button', { name: /Продолжить/i }).click();
    await expect(page).toHaveURL(/step=vendor/);
    await expect(page.getByLabel(/Название вендора/i)).not.toHaveValue('');
    monitor.assertClean();
  });

  test('escape closes dialog', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await page.locator('a[href="/"]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expectNoBlockingOverlay(page);
    monitor.assertClean();
  });
});
