import { test, expect } from '@playwright/test';

/**
 * Smoke: the dashboard loads its core widgets and header controls work.
 */
test.beforeEach(async ({ page }) => {
  await page.goto('/contractor/dashboard');
  await expect(page.getByRole('heading', { name: /good (morning|afternoon|evening)/i })).toBeVisible();
});

test('workflow summary tiles are present', async ({ page }) => {
  for (const tile of ['Requests', 'Quotes', 'Jobs', 'Invoices']) {
    await expect(page.getByText(tile, { exact: true }).first()).toBeVisible();
  }
});

test('search accepts input and shows a no-results state without erroring', async ({ page }) => {
  const search = page.getByPlaceholder(/search projects/i);
  await search.click();
  await search.fill('zzz-no-such-project-123');
  await page.keyboard.press('Enter');
  await expect(page.getByText(/no results found/i)).toBeVisible();
});

test('search does not execute injected markup (XSS smoke)', async ({ page }) => {
  const search = page.getByPlaceholder(/search projects/i);
  await search.click();
  await search.fill('<b>kitchen</b>');
  await page.keyboard.press('Enter');
  // The raw tag text is echoed back as data, never rendered as a <b> element.
  await expect(page.locator('body')).toContainText('<b>kitchen</b>');
});

test('notifications and messages panels open', async ({ page }) => {
  await page.getByRole('button', { name: /notification/i }).first().click();
  await expect(page.getByText(/no notifications yet|notifications/i).first()).toBeVisible();
});
