import { storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';

// Runs in the "mobile-chromium" project (Pixel 7 viewport, touch enabled).
test.use({ storageState: storageStatePath('technician') });

test('the map, details and navigation work on a phone', async ({ page, mapPage, stock }) => {
  const pallet = await stock.load();
  await mapPage.goto();

  // The whole 5x5 grid fits the screen: no horizontal scrolling.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const viewport = page.viewportSize()!;
  const lastColumn = await mapPage.cell('E1').boundingBox();
  expect(lastColumn!.x + lastColumn!.width).toBeLessThanOrEqual(viewport.width);

  // Tapping a cell opens its details in a bottom drawer.
  await mapPage.cell(pallet.location).tap();
  await expect(mapPage.details).toBeVisible();
  await expect(mapPage.details).toContainText(pallet.pallet_number);
  await expect(mapPage.details.getByRole('button', { name: 'Unload to A1' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mapPage.details).toBeHidden();

  // Navigation lives behind the burger menu.
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'Shuttle status' }).click();
  await expect(page.getByRole('heading', { name: 'Shuttle status' })).toBeVisible();
});
