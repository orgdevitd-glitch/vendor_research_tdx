import { test, expect } from '@playwright/test';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import {
  startResearch,
  fillVendorStep,
  fillScopeStep,
  fillInitiatorStep,
  goToNextStep,
  fillFormToReview,
} from './helpers/form';
import { expectPageInteractive } from './helpers/overlays';
import { VENDOR } from './helpers/constants';

test.describe.configure({ mode: 'serial' });

test.describe('form navigation', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
    await login(page);
    await startResearch(page);
  });

  test('refresh vendor preserves data', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillVendorStep(page);
    await page.reload();
    await expect(page).toHaveURL(/step=vendor/);
    await expect(page.getByLabel(/Название вендора/i)).toHaveValue(VENDOR.name);
    await expect(page.getByRole('button', { name: /Продолжить/i })).toBeEnabled();
    await expectPageInteractive(page);
    monitor.assertClean();
  });

  test('refresh scope preserves data', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillVendorStep(page);
    await goToNextStep(page);
    await fillScopeStep(page);
    await page.reload();
    await expect(page).toHaveURL(/step=scope/);
    await expect(page.getByText(VENDOR.category)).toBeVisible();
    await expect(page.getByRole('button', { name: /Продолжить/i })).toBeEnabled();
    monitor.assertClean();
  });

  test('refresh initiator preserves data', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillVendorStep(page);
    await goToNextStep(page);
    await fillScopeStep(page);
    await goToNextStep(page);
    await fillInitiatorStep(page);
    await page.reload();
    await expect(page).toHaveURL(/step=initiator/);
    await expect(page.getByLabel(/Email инициатора/i)).toHaveValue(VENDOR.initiatorEmail);
    monitor.assertClean();
  });

  test('refresh review preserves data', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillFormToReview(page);
    await page.reload();
    await expect(page).toHaveURL(/step=review/);
    await expect(page.getByRole('heading', { name: VENDOR.name })).toBeVisible();
    await expect(page.locator('main').getByRole('button', { name: /Запустить анализ/i }).first()).toBeEnabled();
    monitor.assertClean();
  });

  test('browser back and forward between steps', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await fillVendorStep(page);
    await goToNextStep(page);
    await fillScopeStep(page);
    await goToNextStep(page);
    await fillInitiatorStep(page);

    await page.goBack();
    await expect(page).toHaveURL(/step=scope/);
    await expect(page.getByText(VENDOR.category)).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/step=initiator/);
    await expect(page.getByLabel(/Email инициатора/i)).toHaveValue(VENDOR.initiatorEmail);
    monitor.assertClean();
  });

  test('unknown step redirects to valid screen', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await page.goto('/research/new?step=unknown');
    await expect(page).toHaveURL(/step=(vendor|scope|initiator|review)/);
    await expect(page.getByLabel(/Название вендора/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Продолжить/i })).toBeEnabled();
    monitor.assertClean();
  });
});
