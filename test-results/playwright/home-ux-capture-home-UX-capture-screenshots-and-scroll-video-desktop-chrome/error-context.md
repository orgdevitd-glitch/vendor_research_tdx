# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: home-ux-capture.spec.ts >> home UX capture >> screenshots and scroll video
- Location: tests\e2e\home-ux-capture.spec.ts:11:3

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected: "http://127.0.0.1:5199/"
Received: "http://127.0.0.1:5199/login"
Timeout:  15000ms

Call log:
  - Expect "toHaveURL" with timeout 15000ms
    33 × unexpected value "http://127.0.0.1:5199/login"

```

```yaml
- banner:
  - text: Vendor Scope
  - heading "Vendor Scope" [level=1]
- heading "Вход в рабочую область" [level=1]
- paragraph: Внутренний инструмент предварительной оценки вендоров. Доступ по общему коду.
- paragraph: Предварительная оценка вендоров
- text: Код доступа
- textbox "Код доступа" [invalid]:
  - /placeholder: ••••••
  - text: "123"
- alert: Слишком много попыток. Попробуйте позже.
- button "Войти"
- region "Notifications alt+T"
```

# Test source

```ts
  1  | import type { Page } from '@playwright/test';
  2  | import { expect } from '@playwright/test';
  3  | import { ACCESS_CODE } from './constants';
  4  | 
  5  | export async function login(page: Page, code = ACCESS_CODE) {
  6  |   await page.goto('/login');
  7  |   await page.getByLabel('Код доступа').fill(code);
  8  |   await page.getByRole('button', { name: 'Войти' }).click();
> 9  |   await expect(page).toHaveURL('/');
     |                      ^ Error: expect(page).toHaveURL(expected) failed
  10 |   await expect(page.getByRole('heading', { name: /Предварительная/i })).toBeVisible();
  11 | }
  12 | 
  13 | export async function clearClientState(page: Page) {
  14 |   await page.goto('/login');
  15 |   await page.evaluate(() => {
  16 |     sessionStorage.clear();
  17 |     localStorage.clear();
  18 |   });
  19 | }
  20 | 
  21 | export async function expireSession(page: Page) {
  22 |   const res = await page.request.post('/api/e2e/expire-session');
  23 |   expect(res.ok()).toBeTruthy();
  24 | }
  25 | 
```