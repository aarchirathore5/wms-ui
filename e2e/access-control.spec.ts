import { storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';

const VALID_LOAD = {
  pallet_number: 'E2E-FORBIDDEN',
  barcode: 'E2EFORBIDDEN',
  product_name: 'Should never be stored',
  quantity: 1,
  location: 'E5',
};

test.describe('auditor: read-only', () => {
  test.use({ storageState: storageStatePath('auditor') });

  test('can inspect pallets but sees no stock operations', async ({ page, mapPage, stock }) => {
    const pallet = await stock.load();
    await mapPage.goto();

    await expect(mapPage.loadButton).toHaveCount(0);
    await mapPage.cell(pallet.location).click();
    await expect(mapPage.details).toContainText(pallet.pallet_number);
    await expect(mapPage.details).toContainText(pallet.product_name);
    await expect(mapPage.details.getByRole('button', { name: /unload/i })).toHaveCount(0);

    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(nav.getByRole('link', { name: 'Auditor dashboard' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Users' })).toHaveCount(0);
  });

  test('is shown a 403 page for user administration', async ({ page }) => {
    await page.goto('/users');
    await expect(page.getByRole('heading', { name: /don.t have access/ })).toBeVisible();
  });

  test('is refused by the API when attempting a load', async ({ apiAs }) => {
    const auditor = await apiAs('auditor');
    const response = await auditor.raw.post('/api/v1/pallets/', { data: VALID_LOAD });
    expect(response.status()).toBe(403);
    expect((await response.json()).error.code).toBe('permission_denied');
  });
});

test.describe('technician: stock operations only', () => {
  test.use({ storageState: storageStatePath('technician') });

  test('has no dashboard or user administration', async ({ page, apiAs }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(nav.getByRole('link', { name: 'Warehouse map' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Auditor dashboard' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Users' })).toHaveCount(0);

    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: /don.t have access/ })).toBeVisible();

    const technician = await apiAs('technician');
    expect((await technician.raw.get('/api/v1/dashboard/summary/')).status()).toBe(403);
    expect((await technician.raw.get('/api/v1/users/')).status()).toBe(403);
  });
});

test.describe('admin: every feature', () => {
  test.use({ storageState: storageStatePath('admin') });

  test('sees all navigation entries and the load action', async ({ page, mapPage }) => {
    await mapPage.goto();
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    for (const name of ['Warehouse map', 'Shuttle status', 'Auditor dashboard', 'Users']) {
      await expect(nav.getByRole('link', { name })).toBeVisible();
    }
    await expect(mapPage.loadButton).toBeVisible();
  });
});
