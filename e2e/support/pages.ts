import { type Locator, type Page, expect } from '@playwright/test';

import type { PalletData } from './api';

/** Page object for the login screen. */
export class LoginPage {
  constructor(private readonly page: Page) {}

  async signIn(username: string, password: string): Promise<void> {
    await this.page.getByLabel('Username').fill(username);
    // Role + accessible name: the visible label also contains the "required" asterisk.
    await this.page.getByRole('textbox', { name: 'Password', exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
  }

  get error(): Locator {
    return this.page.getByRole('alert');
  }
}

/** Page object for the warehouse map: hides selectors, exposes intent. */
export class MapPage {
  readonly details: Locator;
  readonly loadButton: Locator;
  readonly loadDialog: Locator;

  constructor(private readonly page: Page) {
    this.details = page.getByTestId('location-details');
    this.loadButton = page.getByRole('main').getByRole('button', { name: 'Load pallet', exact: true });
    this.loadDialog = page.getByRole('dialog', { name: 'Load pallet' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    // Wait for real data, not just the skeleton.
    await expect(this.cell('A1')).toHaveAttribute('data-state', 'transfer');
  }

  cell(code: string): Locator {
    return this.page.getByTestId(`cell-${code}`);
  }

  async openLoadDialog(): Promise<Locator> {
    await this.loadButton.click();
    await expect(this.loadDialog).toBeVisible();
    return this.loadDialog;
  }

  async fillLoadForm(data: Partial<PalletData>): Promise<void> {
    const dialog = this.loadDialog;
    if (data.palletNumber !== undefined) await dialog.getByLabel('Pallet number').fill(data.palletNumber);
    if (data.barcode !== undefined) await dialog.getByLabel('Barcode').fill(data.barcode);
    if (data.product !== undefined) await dialog.getByLabel('Item / product name').fill(data.product);
    if (data.quantity !== undefined) await dialog.getByLabel('Quantity').fill(String(data.quantity));
    if (data.location !== undefined) {
      await dialog.getByLabel('Destination location').click();
      await this.page.getByRole('option', { name: data.location, exact: true }).click();
    }
  }

  async submitLoad(): Promise<void> {
    await this.loadDialog.getByRole('button', { name: 'Load pallet' }).click();
  }

  async unloadSelected(): Promise<void> {
    await this.details.getByRole('button', { name: 'Unload to A1' }).click();
    const confirm = this.page.getByRole('dialog', { name: 'Unload pallet' });
    await confirm.getByRole('button', { name: 'Unload to A1' }).click();
    await expect(confirm).toBeHidden();
  }
}
