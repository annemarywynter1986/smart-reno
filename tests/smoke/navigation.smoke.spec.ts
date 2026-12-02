import { test, expect } from '@playwright/test';

/**
 * Smoke: every primary contractor route renders without crashing.
 *
 * "Renders" = the SPA resolves the route and paints a heading, and no visible
 * error/crash banner appears. This is a breadth check, not a feature check.
 */
const ROUTES: { path: string; heading: RegExp }[] = [
  { path: '/contractor/dashboard', heading: /good (morning|afternoon|evening)/i },
  { path: '/contractor/leads', heading: /leads/i },
  { path: '/contractor/sales-pipeline', heading: /sales pipeline/i },
  { path: '/contractor/requests', heading: /requests/i },
  { path: '/contractor/quotes', heading: /quotes/i },
  { path: '/contractor/projects', heading: /projects/i },
  { path: '/contractor/schedule', heading: /schedule/i },
  { path: '/contractor/my-day', heading: /my day/i },
  { path: '/contractor/timesheets', heading: /timesheets/i },
  { path: '/contractor/daily-logs', heading: /daily logs/i },
  { path: '/contractor/change-orders', heading: /change orders/i },
  { path: '/contractor/rfis', heading: /rfis/i },
  { path: '/contractor/availability', heading: /availability/i },
  { path: '/contractor/bid-opportunities', heading: /bid opportunities/i },
  { path: '/contractor/my-bids', heading: /my bids/i },
  { path: '/contractor/precon-pipeline', heading: /pre-construction pipeline/i },
  { path: '/contractor/contracts', heading: /contracts/i },
  { path: '/contractor/purchase-orders', heading: /purchase orders/i },
  { path: '/contractor/materials', heading: /materials/i },
  { path: '/contractor/deliveries', heading: /deliveries/i },
  { path: '/contractor/warehouse', heading: /warehouse/i },
  { path: '/contractor/invoices', heading: /invoices/i },
  { path: '/contractor/payments', heading: /payments/i },
  { path: '/contractor/expenses', heading: /expenses/i },
  { path: '/contractor/budget', heading: /budget/i },
  { path: '/contractor/cost-codes', heading: /cost codes/i },
  { path: '/contractor/files', heading: /file management/i },
  { path: '/contractor/company-profile', heading: /company profile/i },
  { path: '/contractor/team', heading: /team management/i },
  { path: '/contractor/settings', heading: /settings/i },
  { path: '/contractor/onboarding', heading: /contractor onboarding/i },
];

for (const { path, heading } of ROUTES) {
  test(`route renders: ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
    // No crash/error boundary surfaced.
    await expect(page.getByText(/something went wrong|unexpected error/i)).toHaveCount(0);
  });
}

test('unknown route shows the 404 page', async ({ page }) => {
  await page.goto('/totally-unknown-page');
  await expect(page.getByText('404')).toBeVisible();
  await expect(page.getByText(/page not found/i)).toBeVisible();
});
