import { storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';

test.use({ storageState: storageStatePath('auditor') });

test.describe('auditor dashboard', () => {
  test('current statistics match the API and the map', async ({ page, apiAs }) => {
    const auditor = await apiAs('auditor');
    await page.goto('/dashboard');
    const summary = await auditor.summary();

    await expect(page.getByTestId('stat-occupied')).toHaveText(String(summary.occupied));
    await expect(page.getByTestId('stat-free')).toHaveText(String(summary.free));
    expect(summary.occupied + summary.free).toBe(24);

    const map = await auditor.map();
    expect(map.filter((cell) => cell.is_occupied)).toHaveLength(summary.occupied);
  });

  test('shows seven days of history whose last point is the live value', async ({ page, apiAs }) => {
    const auditor = await apiAs('auditor');
    await page.goto('/dashboard');
    await expect(page.locator('.recharts-surface').first()).toBeVisible();

    await page.getByText('Table', { exact: true }).click();
    const rows = page.getByTestId('history-table').locator('tbody tr');
    await expect(rows).toHaveCount(7);
    await expect(rows.last()).toContainText('(live)');

    const { occupied } = await auditor.summary();
    await expect(rows.last().locator('td').nth(1)).toHaveText(String(occupied));
  });

  test('inventory search finds a pallet and reflects new stock', async ({ page, stock }) => {
    const pallet = await stock.load();
    await page.goto('/dashboard');

    await page.getByLabel('Search pallets').fill(pallet.pallet_number);
    const table = page.getByTestId('inventory-table');
    await expect(table.locator('tbody tr')).toHaveCount(1);
    await expect(table).toContainText(pallet.location);
    await expect(table).toContainText(pallet.product_name);

    // The activity feed records who did what.
    await expect(page.getByTestId('activity-feed')).toContainText(
      `${pallet.pallet_number} loaded into ${pallet.location}`,
    );
  });
});
