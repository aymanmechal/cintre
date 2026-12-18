import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('sur téléphone, les champs ne font pas zoomer Safari', async ({ page }) => {
  await page.goto('/ajouter');
  const fields = page.locator('input:visible, select:visible, textarea:visible');
  await expect(fields.first()).toBeVisible();
  const sizes = await fields.evaluateAll((elements) =>
    elements.map((element) => parseFloat(getComputedStyle(element).fontSize)),
  );
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
});
