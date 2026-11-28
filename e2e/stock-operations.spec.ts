import { storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';

test.use({ storageState: storageStatePath('technician') });

test.describe('loading and unloading', () => {
  test('load through the dialog, inspect the pallet, then unload it', async ({ page, mapPage, stock }) => {
    const pallet = await stock.plan();
    await mapPage.goto();
    await expect(mapPage.cell(pallet.location)).toHaveAttribute('data-state', 'free');

    await mapPage.openLoadDialog();
    await mapPage.fillLoadForm(pallet);
    await mapPage.submitLoad();

    // Success is communicated, and the map shows the new state.
    await expect(
      page.getByText(`${pallet.palletNumber} was transferred from A1 to ${pallet.location}`),
    ).toBeVisible();
    await expect(mapPage.loadDialog).toBeHidden();
    const cell = mapPage.cell(pallet.location);
    await expect(cell).toHaveAttribute('data-state', 'occupied');
    await expect(cell).toContainText(pallet.palletNumber);

    // The new location is selected and its details come from the API.
    await expect(mapPage.details).toContainText(pallet.product);
    await expect(mapPage.details).toContainText(pallet.barcode);
    await expect(mapPage.details).toContainText(`Loaded A1 → ${pallet.location}`);

    // The server agrees (not just the UI cache).
    expect(await stock.api.inStock(pallet.palletNumber)).toMatchObject({
      location: pallet.location,
      quantity: pallet.quantity,
      product_name: pallet.product,
    });

    await mapPage.unloadSelected();
    await expect(page.getByText(`${pallet.palletNumber} was returned to A1`)).toBeVisible();
    await expect(cell).toHaveAttribute('data-state', 'free');
    expect(await stock.api.inStock(pallet.palletNumber)).toBeUndefined();
  });

  test('client-side validation blocks an invalid load without calling the API', async ({ page, mapPage }) => {
    let loadRequests = 0;
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().endsWith('/api/v1/pallets/')) loadRequests += 1;
    });
    await mapPage.goto();
    const dialog = await mapPage.openLoadDialog();

    await mapPage.fillLoadForm({ palletNumber: 'bad number!', barcode: 'ab', quantity: 0 });
    await mapPage.submitLoad();

    await expect(dialog.getByText('Use 1–32 letters, digits or hyphens')).toBeVisible();
    await expect(dialog.getByText('Use 4–64 letters, digits or hyphens')).toBeVisible();
    await expect(dialog.getByText('Product name is required')).toBeVisible();
    await expect(dialog.getByText('Choose a destination location')).toBeVisible();
    await expect(dialog).toBeVisible();
    expect(loadRequests).toBe(0);
  });

  test('the server rejects a pallet number that is already in stock', async ({ mapPage, stock }) => {
    const existing = await stock.load();
    const attempt = await stock.plan({ palletNumber: existing.pallet_number.toLowerCase() });
    await mapPage.goto();

    await mapPage.openLoadDialog();
    await mapPage.fillLoadForm(attempt);
    await mapPage.submitLoad();

    // The 409 is shown next to the offending field and nothing is stored.
    await expect(
      mapPage.loadDialog.getByText(
        `Pallet ${existing.pallet_number} is already in stock at ${existing.location}.`,
      ),
    ).toBeVisible();
    await expect(mapPage.loadDialog).toBeVisible();
    await expect(mapPage.cell(attempt.location)).toHaveAttribute('data-state', 'free');
  });

  test('the transfer point explains itself and offers no stock action', async ({ mapPage }) => {
    await mapPage.goto();
    await mapPage.cell('A1').click();
    await expect(mapPage.details).toContainText('Transfer point');
    await expect(mapPage.details.getByRole('button')).toHaveCount(0);
  });
});
