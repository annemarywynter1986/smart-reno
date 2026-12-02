import { test as setup, expect } from '@playwright/test';
import { STORAGE_STATE } from '../playwright.config.ts';

/**
 * Signs in to the contractor portal once and saves the session.
 *
 * The sign-in form lives on /partners/apply behind an "Already have an account?
 * Sign in" toggle (the app reuses the apply screen for login). Selectors are
 * resilient (role + accessible name / placeholder) but may need a touch-up if
 * the toggle markup changes — see README "Keeping auth working".
 *
 * Credentials come from env vars so no secret is committed:
 *   SMARTRENO_EMAIL=...  SMARTRENO_PASSWORD=...  npm run test:smoke
 */
setup('authenticate as contractor', async ({ page }) => {
  const email = process.env.SMARTRENO_EMAIL;
  const password = process.env.SMARTRENO_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Set SMARTRENO_EMAIL and SMARTRENO_PASSWORD env vars before running the smoke suite. ' +
        'See .env.example.',
    );
  }

  await page.goto('/partners/apply');

  // Flip the apply form into sign-in mode.
  await page.getByRole('button', { name: /already have an account\?\s*sign in/i }).click();

  // Email + password. Fall back to type if roles differ after the toggle.
  const emailField = page.getByRole('textbox', { name: /email/i }).first();
  await emailField.fill(email);
  await page.getByLabel(/password/i).first().fill(password);

  await page.getByRole('button', { name: /^sign in$|log in/i }).click();

  // Authenticated landing page.
  await page.waitForURL(/\/contractor\/dashboard/, { timeout: 20_000 });
  await expect(page.getByRole('heading', { name: /good (morning|afternoon|evening)/i })).toBeVisible();

  await page.context().storageState({ path: STORAGE_STATE });
});
