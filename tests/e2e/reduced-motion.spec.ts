import { test, expect } from '@playwright/test';
import { attachConsoleMonitor } from './helpers/console';
import { login, clearClientState } from './helpers/auth';
import {
  startResearch,
  fillFormToReview,
  submitResearch,
  waitForResultUrl,
  openProcessMap,
} from './helpers/form';
import { expectPageInteractive } from './helpers/overlays';

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('all primary routes work without animation blocking', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await clearClientState(page);
    await login(page);

    await openProcessMap(page);
    await page.keyboard.press('Escape');
    await expectPageInteractive(page);

    await startResearch(page);
    await fillFormToReview(page);
    await submitResearch(page);
    await waitForResultUrl(page);

    await page.getByRole('button', { name: /О методике/i }).click();
    await page.keyboard.press('Escape');
    await expectPageInteractive(page);

    await page.getByRole('button', { name: /На главную/i }).first().click();
    await expect(page).toHaveURL('/');
    monitor.assertClean();
  });
});
