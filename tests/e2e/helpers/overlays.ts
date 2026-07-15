import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export async function expectPageInteractive(page: Page) {
  const visibleDialogs = page.locator('[role="dialog"][aria-modal="true"]:visible');
  await expect(visibleDialogs).toHaveCount(0);

  const visibleOverlays = page.locator(
    'button[aria-label="Закрыть"][class*="fixed inset-0"]:visible, button[aria-label="Закрыть меню"]:visible',
  );
  const overlayCount = await visibleOverlays.count();
  expect(overlayCount).toBe(0);

  const bodyStyles = await page.evaluate(() => ({
    overflow: document.body.style.overflow,
    pointerEvents: document.body.style.pointerEvents,
  }));
  expect(bodyStyles.overflow).not.toBe('hidden');
  expect(bodyStyles.pointerEvents).not.toBe('none');

  const centerInteractive = await page.evaluate(() => {
    const el = document.elementFromPoint(
      Math.floor(window.innerWidth / 2),
      Math.floor(window.innerHeight / 2),
    );
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    if (['button', 'a', 'input', 'textarea', 'select', 'main', 'header'].includes(tag)) {
      return true;
    }
    return Boolean(el.closest('main, header, [role="main"], button, a, input'));
  });
  expect(centerInteractive).toBe(true);
}

export async function expectNoBlockingOverlay(page: Page) {
  await expect(page.locator('[role="dialog"][aria-modal="true"]:visible')).toHaveCount(0);
}

export async function elementAtPointIsInteractive(page: Page, x: number, y: number) {
  const info = await page.evaluate(({ px, py }) => {
    const el = document.elementFromPoint(px, py);
    if (!el) return { ok: false, tag: null };
    const style = window.getComputedStyle(el);
    return {
      ok: style.pointerEvents !== 'none' && style.visibility !== 'hidden',
      tag: el.tagName,
    };
  }, { px: x, py: y });
  expect(info.ok).toBe(true);
}
