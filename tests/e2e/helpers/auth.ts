import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { ACCESS_CODE } from './constants';

export async function login(page: Page, code = ACCESS_CODE) {
  await page.goto('/login');
  await page.getByLabel('Код доступа').fill(code);
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { name: /Предварительная/i })).toBeVisible();
}

export async function clearClientState(page: Page) {
  await page.goto('/login');
  await page.evaluate(() => {
    sessionStorage.clear();
    localStorage.clear();
  });
}

export async function expireSession(page: Page) {
  const res = await page.request.post('/api/e2e/expire-session');
  expect(res.ok()).toBeTruthy();
}
