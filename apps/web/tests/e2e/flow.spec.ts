import { test, expect } from '@playwright/test';

// Walks the whole flow against the bundled offline sample wire, so this passes
// with no API key and no network. Extend with assertions on real sources later.
test('date -> themes -> reading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Read the sky/i })).toBeVisible();

  // Pick a fixed date and run the analysis.
  await page.locator('#date').fill('2026-06-18');
  await page.getByRole('button', { name: /Read the sky/i }).click();

  // Theme cards appear.
  const firstTheme = page.locator('.card').first();
  await expect(firstTheme).toBeVisible({ timeout: 15_000 });

  // Selecting a theme produces a reading with the behind-the-curtain panel.
  await firstTheme.click();
  await expect(page.locator('.reading')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Behind the curtain/i)).toBeVisible();

  // We can start over.
  await page.getByRole('button', { name: /Read a new day/i }).click();
  await expect(page.getByRole('heading', { name: /Read the sky/i })).toBeVisible();
});
