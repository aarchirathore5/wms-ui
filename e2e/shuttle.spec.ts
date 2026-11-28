import { ROLES, storageStatePath } from './support/env';
import { expect, test } from './support/fixtures';

for (const role of ROLES) {
  test.describe(`shuttle status as ${role}`, () => {
    test.use({ storageState: storageStatePath(role) });

    test('shows identifier, status and battery from the database', async ({ page, apiAs }) => {
      const [shuttle] = await (await apiAs(role)).shuttles();
      expect(shuttle, 'a shuttle is configured').toBeDefined();

      await page.goto('/shuttle');
      const card = page.getByTestId(`shuttle-${shuttle!.identifier}`);
      await expect(card.getByRole('heading', { name: shuttle!.identifier })).toBeVisible();
      await expect(card.getByTestId('shuttle-status')).toHaveText(shuttle!.status_label);
      await expect(card.getByTestId('shuttle-battery')).toHaveText(`${shuttle!.battery_percent}%`);
    });
  });
}
