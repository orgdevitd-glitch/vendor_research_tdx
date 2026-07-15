import { test, expect } from '@playwright/test';
import { attachConsoleMonitor } from './helpers/console';
import { clearClientState } from './helpers/auth';
import { startResearch, fillVendorStep } from './helpers/form';

test.describe('keyboard navigation', () => {
  test('keyboard flow through login and form', async ({ page }) => {
    const monitor = attachConsoleMonitor(page);
    await clearClientState(page);

    await page.goto('/login');
    await page.getByLabel('Код доступа').focus();
    await page.keyboard.type('123');
    await page.getByRole('button', { name: 'Войти' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: /Предварительная/i })).toBeVisible();

    await page.keyboard.press('Tab');
    await startResearch(page);
    await fillVendorStep(page);

    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused).toBeTruthy();

    await page.getByRole('button', { name: /Продолжить/i }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/step=scope/);
    monitor.assertClean();
  });
});
