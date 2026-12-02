import { test, expect } from '@playwright/test';

/**
 * Smoke: the New Quote builder opens, calculates line-item totals, and clamps
 * invalid input. Does NOT send any quote (no outbound email from a smoke run).
 *
 * The negative-quantity and markup assertions double as regression guards for
 * BUG-002 (input validation) and BUG-001 (unlabeled default markup). The markup
 * case is marked `fixme` until product confirms the intended default — see the
 * bug report before changing the expectation.
 */
test('can open a blank quote builder', async ({ page }) => {
  await page.goto('/contractor/quotes');
  await page.getByRole('button', { name: /new quote/i }).click();
  await page.getByRole('button', { name: /create blank quote/i }).click();
  await expect(page).toHaveURL(/\/(quotes\/new|estimates\/)/);
  await expect(page.getByText(/scope.*project description/i)).toBeVisible();
});

test('line-item total = qty x (materials + labor)', async ({ page }) => {
  await page.goto('/contractor/quotes');
  await page.getByRole('button', { name: /new quote/i }).click();
  await page.getByRole('button', { name: /create blank quote/i }).click();

  await page.getByRole('button', { name: /^add line item$/i }).first().click();

  const qty = page.getByRole('spinbutton').nth(0);
  const mat = page.getByRole('spinbutton').nth(1);
  const labor = page.getByRole('spinbutton').nth(2);

  await qty.fill('3');
  await mat.fill('100');
  await labor.fill('50');
  await page.getByPlaceholder(/add specifications/i).click(); // blur to recalc

  // Internal cost basis: 3 * (100 + 50) = 450.
  await expect(page.getByText('$450.00').first()).toBeVisible();
});

test('negative quantity is clamped (not accepted as-is)', async ({ page }) => {
  await page.goto('/contractor/quotes');
  await page.getByRole('button', { name: /new quote/i }).click();
  await page.getByRole('button', { name: /create blank quote/i }).click();
  await page.getByRole('button', { name: /^add line item$/i }).first().click();

  const qty = page.getByRole('spinbutton').nth(0);
  await qty.fill('-5');
  // UI rejects the negative and falls back to a non-negative value.
  await expect(qty).not.toHaveValue('-5');
});

test.fixme('subtotal equals line-item sum when no markup multiplier is chosen (BUG-001)', async ({ page }) => {
  // Currently FAILS: with the Markup Multiplier dropdown blank, a $450 cost
  // basis produces a $900 client subtotal (an invisible 2x). Re-enable once the
  // default markup is either labeled in the UI or set to 1x. See
  // bugs/BUG-001-unlabeled-default-markup-doubles-quote.md.
  await page.goto('/contractor/quotes');
  await page.getByRole('button', { name: /new quote/i }).click();
  await page.getByRole('button', { name: /create blank quote/i }).click();
  await page.getByRole('button', { name: /^add line item$/i }).first().click();

  await page.getByRole('spinbutton').nth(0).fill('3');
  await page.getByRole('spinbutton').nth(1).fill('100');
  await page.getByRole('spinbutton').nth(2).fill('50');
  await page.getByPlaceholder(/add specifications/i).click();

  await expect(page.getByText(/subtotal \(with markup\)/i).locator('..')).toContainText('$450.00');
});
