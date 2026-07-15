import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { VENDOR } from './constants';

function formRoot(page: Page) {
  return page.locator('main');
}

export async function startResearch(page: Page) {
  await page.getByRole('button', { name: /Начать исследование/i }).click();
  await expect(page).toHaveURL(/\/research\/new\?step=vendor/);
}

async function fillAndCommit(
  page: Page,
  label: RegExp | string,
  value: string,
) {
  const field = formRoot(page).getByLabel(label).last();
  await field.fill(value);
  await field.blur();
}

export async function fillVendorStep(page: Page, vendor = VENDOR) {
  await fillAndCommit(page, /Название вендора/i, vendor.name);
  await fillAndCommit(page, /Страна/i, vendor.country);
  await fillAndCommit(page, /Регион анализа/i, vendor.region);
  await waitForDraftSaved(page);
}

export async function waitForDraftSaved(page: Page, vendorName = VENDOR.name) {
  await page.waitForFunction((name) => {
    const raw = sessionStorage.getItem('vendor-scope:research-draft');
    return Boolean(raw && raw.includes(String(name)));
  }, vendorName);
}

export async function goToNextStep(page: Page) {
  const currentStep = new URL(page.url()).searchParams.get('step') ?? 'vendor';
  const order = ['vendor', 'scope', 'initiator', 'review'] as const;
  const nextStep = order[order.indexOf(currentStep as (typeof order)[number]) + 1];
  const btn = page.locator('main').getByRole('button', { name: /Продолжить|Проверить данные/i }).last();
  await btn.click();
  if (nextStep) {
    await expect(page).toHaveURL(new RegExp(`step=${nextStep}`));
  }
}

export async function goBackStep(page: Page) {
  await page.getByRole('button', { name: /Назад|На главную/i }).first().click();
}

export async function fillScopeStep(page: Page, vendor = VENDOR) {
  const root = formRoot(page);
  const categoryInput = root.getByPlaceholder(/Категория \+ Enter/i);
  await categoryInput.fill(vendor.category);
  await categoryInput.press('Enter');
  await expect(root.getByText(vendor.category)).toBeVisible();

  const brandInput = root.getByPlaceholder(/Бренд \+ Enter/i);
  await brandInput.fill(vendor.brand);
  await brandInput.press('Enter');
  await expect(root.getByText(vendor.brand)).toBeVisible();

  const sourceInput = root.getByPlaceholder('https://example.com');
  await sourceInput.fill(vendor.source);
  await root.getByRole('button', { name: 'Добавить' }).click();
  await expect(root.getByText('example.com', { exact: true }).first()).toBeVisible();
  await waitForDraftSaved(page);
}

export async function fillInitiatorStep(page: Page, vendor = VENDOR) {
  await fillAndCommit(page, /Имя инициатора/i, vendor.initiatorName);
  await fillAndCommit(page, /Email инициатора/i, vendor.initiatorEmail);
  await waitForDraftSaved(page, vendor.initiatorEmail);
}

export async function submitResearch(page: Page) {
  await formRoot(page).getByRole('button', { name: /Запустить анализ/i }).first().click();
}

export async function openStatusFromHome(page: Page, statusUrl?: string) {
  const openBtn = page.getByRole('button', { name: /Открыть статус/i });
  if (await openBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
    await openBtn.click();
    return;
  }
  if (statusUrl) {
    await page.goto(statusUrl);
    return;
  }
  const token = await page.evaluate(() => {
    const raw = sessionStorage.getItem('vendor-scope:session-research');
    if (!raw) return null;
    const list = JSON.parse(raw) as Array<{ publicToken?: string }>;
    return list[0]?.publicToken ?? null;
  });
  if (token) {
    await page.goto(`/research/${token}/status`);
  }
}

export async function waitForProcessingUrl(page: Page) {
  await expect(page).toHaveURL(/\/research\/[^/]+\/status/, { timeout: 30_000 });
}

export async function waitForResultUrl(page: Page) {
  await expect(page).toHaveURL(/\/research\/[^/]+\/result/, { timeout: 60_000 });
}

export async function openProcessMap(page: Page) {
  const btn = page.getByRole('button', { name: /Карта процесса/i });
  if (await btn.isVisible()) {
    await btn.click();
  } else {
    await page.getByRole('button', { name: 'Меню' }).click();
    await page.getByRole('button', { name: 'Карта процесса' }).click();
  }
  await expect(page.getByRole('dialog', { name: /Карта процесса/i })).toBeVisible();
}

export async function closeTopDialog(page: Page) {
  const dialog = page.locator('[role="dialog"][aria-modal="true"]:visible');
  if ((await dialog.count()) === 0) return;
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0, { timeout: 5_000 });
}

export async function fillFormToReview(page: Page) {
  await fillVendorStep(page);
  await goToNextStep(page);
  await expect(page).toHaveURL(/step=scope/);

  await fillScopeStep(page);
  await goToNextStep(page);
  await expect(page).toHaveURL(/step=initiator/);

  await fillInitiatorStep(page);
  await goToNextStep(page);
  await expect(page).toHaveURL(/step=review/);
}
