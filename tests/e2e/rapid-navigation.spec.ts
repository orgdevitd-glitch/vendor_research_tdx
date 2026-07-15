import { test, expect } from '@playwright/test';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import {
  startResearch,
  fillVendorStep,
  fillFormToReview,
  goToNextStep,
} from './helpers/form';
import { expectPageInteractive, expectNoBlockingOverlay } from './helpers/overlays';

test.describe('rapid navigation', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
    await login(page);
    await startResearch(page);
  });

  test('fast forward-back keeps form interactive', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillVendorStep(page);
    await page.getByRole('button', { name: /Продолжить/i }).click();
    await page.waitForTimeout(80);
    await page.getByRole('button', { name: /Назад/i }).first().click();

    await expect(page).toHaveURL(/step=vendor/);
    await expect(page.getByLabel(/Название вендора/i)).toBeVisible();
    await expectNoBlockingOverlay(page);
    await expect(page.getByRole('button', { name: /Продолжить/i })).toBeEnabled();
    monitor.assertClean();
  });

  test('double submit creates one research', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    let createCount = 0;
    page.on('request', (req) => {
      if (req.method() === 'POST' && /\/api\/research$/.test(req.url())) {
        createCount += 1;
      }
    });

    await fillFormToReview(page);
    const btn = page.locator('main').getByRole('button', { name: /Запустить анализ/i }).first();
    await btn.click();
    await btn.click({ force: true }).catch(() => undefined);

    await expect(page).toHaveURL(/\/research\/[^/]+\/(status|result)/, { timeout: 45_000 });
    expect(createCount).toBe(1);
    await expect(page.getByRole('button', { name: /На главную/i }).first()).toBeEnabled();
    monitor.assertClean();
  });

  test('wordmark during route transition reaches home', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillVendorStep(page);
    await goToNextStep(page);
    await page.locator('a[href="/"]').click();
    const leaveDialog = page.getByRole('dialog', { name: /Выйти из анализа/i });
    if (await leaveDialog.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await page.getByRole('button', { name: 'Выйти на главную' }).click();
    }
    await expect(page).toHaveURL('/');
    await expectPageInteractive(page);
    monitor.assertClean();
  });
});
