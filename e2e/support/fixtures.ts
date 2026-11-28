import { test as base } from '@playwright/test';

import { StockHelper, WmsApi } from './api';
import type { Role } from './env';
import { MapPage } from './pages';

interface Fixtures {
  /** API client authenticated as any role; disposed automatically. */
  apiAs: (role: Role) => Promise<WmsApi>;
  /** Technician-backed stock helper; unloads everything the test loaded. */
  stock: StockHelper;
  mapPage: MapPage;
}

export const test = base.extend<Fixtures>({
  apiAs: async ({}, use) => {
    const clients: WmsApi[] = [];
    await use(async (role) => {
      const client = await WmsApi.as(role);
      clients.push(client);
      return client;
    });
    await Promise.all(clients.map((client) => client.dispose()));
  },

  stock: async ({ apiAs }, use) => {
    const helper = new StockHelper(await apiAs('technician'));
    await use(helper);
    await helper.cleanup(); // runs even when the test failed
  },

  mapPage: async ({ page }, use) => {
    await use(new MapPage(page));
  },
});

export { expect } from '@playwright/test';
