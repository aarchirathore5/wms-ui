import type { Page } from '@playwright/test';

import { storageStatePath, uniqueSuffix } from './support/env';
import { expect, test } from './support/fixtures';
import { LoginPage } from './support/pages';

test.use({ storageState: storageStatePath('admin') });

async function openRowAction(page: Page, username: string, action: string) {
  await page.getByRole('button', { name: `Actions for ${username}` }).click();
  await page.getByRole('menuitem', { name: action }).click();
}

test('admin manages a user from creation to removed access', async ({ page, browser }) => {
  const username = `e2e_${uniqueSuffix().toLowerCase()}`;
  const firstPassword = `First-${uniqueSuffix()}`;
  const secondPassword = `Second-${uniqueSuffix()}`;

  // 1. Create a technician.
  await page.goto('/users');
  await page.getByRole('button', { name: 'New user' }).click();
  const create = page.getByRole('dialog', { name: 'Create user' });
  await create.getByLabel('Username').fill(username);
  await create.getByRole('textbox', { name: 'Password', exact: true }).fill(firstPassword);
  await create.getByLabel('Confirm password').fill(firstPassword);
  await create.getByRole('button', { name: 'Create user' }).click();
  const row = page.getByTestId(`user-row-${username}`);
  await expect(row).toContainText('Technician');
  await expect(row).toContainText('Active');

  // 2. The new user can sign in and gets technician capabilities.
  // Explicitly empty: `test.use({ storageState })` also applies to browser.newContext().
  const userContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  try {
    const userPage = await userContext.newPage();
    await userPage.goto('/login');
    await new LoginPage(userPage).signIn(username, firstPassword);
    await expect(userPage.getByRole('button', { name: 'Load pallet', exact: true })).toBeVisible();

    // 3. Resetting the password signs them out everywhere.
    await openRowAction(page, username, 'Reset password');
    const reset = page.getByRole('dialog', { name: `Reset password for ${username}` });
    await reset.getByLabel('New password').fill(secondPassword);
    await reset.getByLabel('Confirm password').fill(secondPassword);
    await reset.getByRole('button', { name: 'Set password' }).click();
    await expect(reset).toBeHidden();

    await userPage.reload();
    await expect(userPage).toHaveURL(/\/login$/);
    const login = new LoginPage(userPage);
    await login.signIn(username, firstPassword);
    await expect(login.error).toContainText('No active account');
    await login.signIn(username, secondPassword);
    await expect(userPage.getByRole('heading', { name: 'Warehouse map' })).toBeVisible();

    // 4. Removing access takes effect immediately, and the account is kept.
    await openRowAction(page, username, 'Remove access');
    await page.getByRole('dialog', { name: 'Remove access' }).getByRole('button', { name: 'Remove access' }).click();
    await expect(row).toContainText('Access removed');

    await userPage.reload();
    await expect(userPage).toHaveURL(/\/login$/);
    await login.signIn(username, secondPassword);
    await expect(login.error).toContainText('No active account');
  } finally {
    await userContext.close();
  }
});

test('admin accounts cannot be edited from the UI', async ({ page }) => {
  await page.goto('/users');
  const adminRow = page.getByTestId(/^user-row-/).filter({ hasText: 'Admin' }).first();
  await expect(adminRow.getByLabel('Protected account')).toBeVisible();
  await expect(adminRow.getByRole('button', { name: /^Actions for/ })).toHaveCount(0);
});
