import { test, expect } from '@playwright/test';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import {
  fillFormToReview,
  submitResearch,
  waitForResultUrl,
  startResearch,
  openStatusFromHome,
} from './helpers/form';
import { expectPageInteractive, expectNoBlockingOverlay } from './helpers/overlays';

test.describe('processing and result routes', () => {
  test.beforeEach(async ({ page }) => {
    await clearClientState(page);
    await login(page);
  });

  test('processing direct URL refresh and home roundtrip', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await startResearch(page);
    await fillFormToReview(page);
    await submitResearch(page);
    await page.waitForURL(/\/status/, { timeout: 10_000 });
    const statusUrl = page.url();

    await page.reload();
    await expect(page).toHaveURL(/\/status/);
    await expect(page.getByRole('heading', { name: /Анализ запущен/i })).toBeVisible();

    await expect(page.getByText(/Последние события/i)).toBeVisible({ timeout: 10_000 });

    await page.getByTestId('current-stage-trigger').click();
    await expect(page.getByTestId('current-stage-sheet')).toBeVisible();
    await page.keyboard.press('Escape');
    await expectNoBlockingOverlay(page);

    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(1500);
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(Math.abs(scrollAfter - scrollBefore)).toBeLessThan(120);

    await expect(page.getByText(/Последние события/i)).toBeVisible();

    await page.getByRole('button', { name: /На главную/i }).first().click();
    await expect(page).toHaveURL('/');
    await openStatusFromHome(page, statusUrl);
    await expect(page).toHaveURL(/\/(status|result)/);

    await waitForResultUrl(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    monitor.assertClean();
  });

  test('result direct URL reload works after completion', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await startResearch(page);
    await fillFormToReview(page);
    await submitResearch(page);
    await waitForResultUrl(page);
    const resultUrl = page.url();

    await page.goto(resultUrl);
    await page.reload();
    await expect(page).toHaveURL(/\/result/);
    await expectPageInteractive(page);
    monitor.assertClean();
  });

  test('unknown token shows error with exits', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await page.goto('/research/unknown-token-xyz/status');
    await expect(page.getByText(/не найдено/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /На главную/i })).toBeEnabled();
    await expect(page.getByRole('button', { name: /Новый анализ/i })).toBeEnabled();
    monitor.assertClean();
  });
});
