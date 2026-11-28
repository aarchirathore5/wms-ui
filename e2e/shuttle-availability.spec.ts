import type { Shuttle } from '../src/api/types';

import { storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';

test.use({ storageState: storageStatePath('technician') });

test('stock operations pause while the shuttle is unavailable and resume with a notice', async ({
  page,
  mapPage,
  apiAs,
  stock,
}) => {
  const [shuttle] = await (await apiAs('technician')).shuttles();
  const freeCode = await stock.freeLocation();

  // The app has no endpoint to take the shuttle offline (only the Django admin can),
  // so this UI test fakes the API's answer. The API's own 409 is covered by pytest.
  const reason = `Shuttle ${shuttle!.identifier} is maintenance.`;
  const offline: Shuttle = {
    ...shuttle!,
    status: 'maintenance',
    status_label: 'Maintenance',
    is_available: false,
    unavailability_reason: reason,
  };
  await page.route('**/api/v1/shuttles/', (route) => route.fulfill({ json: [offline] }));

  await mapPage.goto();
  const banner = page.getByTestId('operations-paused');
  await expect(banner).toContainText(reason);
  await expect(mapPage.loadButton).toBeDisabled();
  await mapPage.cell(freeCode).click();
  await expect(mapPage.details.getByRole('button', { name: 'Load pallet here' })).toBeDisabled();

  // The shuttle comes back: the next poll (every 10 s) re-enables everything and says so.
  await page.unroute('**/api/v1/shuttles/');
  await expect(page.getByText(`Shuttle ${shuttle!.identifier} is available again`)).toBeVisible({
    timeout: 15_000,
  });
  await expect(banner).toBeHidden();
  await expect(mapPage.loadButton).toBeEnabled();
  await expect(mapPage.details.getByRole('button', { name: 'Load pallet here' })).toBeEnabled();
});
