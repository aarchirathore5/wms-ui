import { expect, test as setup } from '@playwright/test';

import { ROLES, ROLE_LABEL, credentials, storageStatePath } from './support/env';
import { LoginPage } from './support/pages';

/**
 * Signs in once per role through the real login form and saves the browser
 * state. Other tests start already authenticated, which keeps them fast and
 * avoids tripping the API's login rate limit.
 */
for (const role of ROLES) {
  setup(`sign in as ${role}`, async ({ page }) => {
    const { username, password } = credentials(role);
    await page.goto('/login');
    await new LoginPage(page).signIn(username, password);

    await expect(page.getByTestId('current-role')).toHaveText(ROLE_LABEL[role]);
    await page.context().storageState({ path: storageStatePath(role) });
  });
}
