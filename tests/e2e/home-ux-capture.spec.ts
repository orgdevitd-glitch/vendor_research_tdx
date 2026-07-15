import { test, expect } from '@playwright/test';
import path from 'node:path';
import { login, clearClientState } from './helpers/auth';
import { attachConsoleMonitor } from './helpers/console';

const OUT = path.join('docs/visual-review/home');

test.use({ video: 'on' });

test.describe('home UX capture', () => {
  test('screenshots and scroll video', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'desktop capture only');

    const monitor = attachConsoleMonitor(page);
    await clearClientState(page);
    await login(page);

    await page.screenshot({ path: path.join(OUT, 'home-full.png'), fullPage: true });

    await page.getByRole('heading', { name: 'Для кого' }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'section-03-audience.png') });

    await page.getByRole('heading', { name: 'Что анализируется' }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'section-04-funnel.png') });

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
    await page.waitForTimeout(300);
    await page.evaluate(async () => {
      const step = Math.max(window.innerHeight * 0.35, 280);
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo({ top: y, behavior: 'smooth' });
        await new Promise((r) => setTimeout(r, 450));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await new Promise((r) => setTimeout(r, 600));
    });

    monitor.assertClean();
    expect(await page.getByRole('heading', { name: /Предварительная/i }).isVisible()).toBeTruthy();

    await page.video()?.saveAs(path.join(OUT, 'home-scroll-review.webm'));
  });
});
