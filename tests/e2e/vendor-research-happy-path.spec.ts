import { test, expect } from '@playwright/test';
import path from 'node:path';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import {
  startResearch,
  fillVendorStep,
  fillScopeStep,
  fillInitiatorStep,
  goToNextStep,
  submitResearch,
  waitForResultUrl,
  openProcessMap,
  closeTopDialog,
  openStatusFromHome,
} from './helpers/form';
import { expectPageInteractive, expectNoBlockingOverlay } from './helpers/overlays';
import { SCREENSHOT_DIR, VENDOR } from './helpers/constants';

test.describe('vendor research happy path', () => {
  test('full journey from login to new research', async ({ page }, testInfo) => {
    const monitor = attachConsoleMonitor(page);
    let createCount = 0;
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/api/research') && !req.url().includes('retry')) {
        createCount += 1;
      }
    });

    await clearClientState(page);
    await login(page);

    if (testInfo.project.name === 'acceptance-video' || testInfo.project.name === 'desktop-chrome') {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'home.png'), fullPage: true });
    }
    if (testInfo.project.name === 'mobile-chrome' || testInfo.project.name === 'mobile-small') {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-home.png'), fullPage: true });
    }

    await openProcessMap(page);
    await expect(page.getByRole('heading', { name: 'Карта процесса' })).toBeVisible();
    await closeTopDialog(page);
    await expectNoBlockingOverlay(page);

    await startResearch(page);
    await fillVendorStep(page);
    if (testInfo.project.name === 'desktop-chrome') {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'vendor-step.png') });
    }

    await goToNextStep(page);
    await expect(page).toHaveURL(/step=scope/);
    await fillScopeStep(page);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'scope-step.png') });

    await goToNextStep(page);
    await expect(page).toHaveURL(/step=initiator/);
    await fillInitiatorStep(page);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'initiator-step.png') });

    await goToNextStep(page);
    await expect(page).toHaveURL(/step=review/);
    await expect(page.getByRole('heading', { name: VENDOR.name })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'review.png') });

    await page.getByRole('button', { name: 'Вернуться и изменить' }).click();
    await expect(page).toHaveURL(/step=initiator/);
    await page.getByRole('button', { name: 'Назад' }).click();
    await expect(page).toHaveURL(/step=scope/);
    await expect(page.getByText(VENDOR.category)).toBeVisible();
    await expect(page.getByText(VENDOR.brand)).toBeVisible();

    await goToNextStep(page);
    await goToNextStep(page);
    await expect(page).toHaveURL(/step=review/);

    const statusUrlPromise = page.waitForURL(/\/research\/[^/]+\/status/, { timeout: 45_000 });
    await submitResearch(page);
    await statusUrlPromise;
    const statusUrl = page.url();
    expect(createCount).toBe(1);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'processing.png') });
    if (testInfo.project.name === 'mobile-chrome' || testInfo.project.name === 'mobile-small') {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-processing.png'), fullPage: true });
    }

    await page.getByRole('button', { name: /На главную/i }).first().click();
    await expect(page).toHaveURL('/');
    await expect(page.getByText(/продолжается|E2E Test Vendor/i).first()).toBeVisible({ timeout: 15_000 });

    await openStatusFromHome(page, statusUrl);
    await expect(page).toHaveURL(/\/(status|result)/);

    await waitForResultUrl(page);
    await expect(page.getByRole('heading', { name: VENDOR.name })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'result.png') });
    if (testInfo.project.name === 'mobile-chrome' || testInfo.project.name === 'mobile-small') {
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-result.png'), fullPage: true });
    }

    await page.getByRole('button', { name: /О методике/i }).click();
    await expect(page.getByRole('dialog', { name: /О методике/i })).toBeVisible();
    await closeTopDialog(page);
    await expectPageInteractive(page);

    await page.getByRole('button', { name: /Новый анализ/i }).first().click();
    await expect(page).toHaveURL(/step=vendor/);
    await expect(page.locator('main').getByLabel(/Название вендора/i)).toHaveValue('');

    if (testInfo.project.name === 'acceptance-video') {
      const video = testInfo.video;
      if (video) {
        const dest = path.join('docs/visual-review', 'vendor-scope-navigation-acceptance.webm');
        await page.context().close();
        const fs = await import('node:fs/promises');
        await fs.copyFile(video.path(), dest).catch(() => undefined);
      }
    }

    monitor.assertClean();
  });
});
