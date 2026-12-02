import { test, expect } from '@playwright/test';

/**
 * Smoke: the onboarding wizard loads, enforces its required fields, and
 * (regression guards) rejects clearly invalid values.
 *
 * The validation cases are marked `fixme` because they currently FAIL — step 1
 * accepts a 1-char address, negative years, an 8-digit crew size, a non-URL
 * website, and a `javascript:` social URL, then advances. See
 * bugs/BUG-002-onboarding-accepts-invalid-input.md.
 */
test('wizard loads on step 1 of 9', async ({ page }) => {
  await page.goto('/contractor/onboarding');
  await expect(page.getByRole('heading', { name: /contractor onboarding/i })).toBeVisible();
  await expect(page.getByText(/step 1 of 9/i).first()).toBeVisible();
});

test('required fields block advancing when empty', async ({ page }) => {
  await page.goto('/contractor/onboarding');
  // Clear address, then try to continue.
  const address = page.getByPlaceholder(/123 main st/i);
  await address.fill('');
  await page.getByRole('button', { name: /save & continue/i }).click();
  await expect(page.getByText(/company address is required/i)).toBeVisible();
});

test.fixme('rejects a negative "years in business" (BUG-002)', async ({ page }) => {
  await page.goto('/contractor/onboarding');
  await page.getByPlaceholder(/123 main st/i).fill('123 Main St, Hackensack, NJ');
  await page.getByRole('spinbutton').first().fill('-3'); // Years in Business
  await page.getByRole('button', { name: /save & continue/i }).click();
  await expect(page.getByText(/years.*(must|valid|positive)/i)).toBeVisible();
});

test.fixme('rejects a javascript: URL in a social link field (BUG-002)', async ({ page }) => {
  await page.goto('/contractor/onboarding');
  const google = page.getByPlaceholder(/google business/i);
  await google.fill('javascript:alert(1)');
  await page.getByRole('button', { name: /save & continue/i }).click();
  await expect(page.getByText(/valid url|invalid/i)).toBeVisible();
});
