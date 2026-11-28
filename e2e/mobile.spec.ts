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

  // Unloading confirms as a second step inside the drawer. (A modal opened from
  // the drawer used to stack underneath it: invisible, yet holding focus.)
  // Tapping checks the buttons really receive input, not just that they exist.
  await mapPage.details.getByRole('button', { name: 'Unload to A1' }).tap();
  const confirm = page.getByRole('dialog', { name: 'Unload pallet' });
  await expect(confirm).toContainText(pallet.pallet_number);
  await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused(); // a stray Enter can't commit
  await confirm.getByRole('button', { name: 'Cancel' }).tap();
  await expect(mapPage.details.getByRole('button', { name: 'Unload to A1' })).toBeFocused();

  await mapPage.unloadSelected();
  await expect(mapPage.cell(pallet.location)).toHaveAttribute('data-state', 'free');
  await expect(mapPage.details).toContainText('This storage location is free.');
  await page.keyboard.press('Escape');
  await expect(mapPage.details).toBeHidden();

  // Navigation lives behind the burger menu.
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'Shuttle status' }).click();
  await expect(page.getByRole('heading', { name: 'Shuttle status' })).toBeVisible();
});
