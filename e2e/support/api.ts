import { readFileSync } from 'node:fs';

import { type APIRequestContext, expect, request } from '@playwright/test';

import type { LoadPalletRequest, Location, Pallet, Shuttle, WarehouseSummary } from '../../src/api/types';

import { API_BASE_URL, type Role, storageStatePath, uniqueSuffix } from './env';

/** Reuse the access token captured by auth.setup.ts: no extra logins (and no login throttling). */
function accessTokenFor(role: Role): string {
  const state = JSON.parse(readFileSync(storageStatePath(role), 'utf8')) as {
    origins: { localStorage: { name: string; value: string }[] }[];
  };
  const session = state.origins
    .flatMap((origin) => origin.localStorage)
    .find((entry) => entry.name === 'wms.session');
  if (!session) throw new Error(`No saved session for ${role}; did the setup project run?`);
  return (JSON.parse(session.value) as { access: string }).access;
}

/** Typed client for preparing data and asserting server-side state from tests. */
export class WmsApi {
  private constructor(readonly raw: APIRequestContext) {}

  static async as(role: Role): Promise<WmsApi> {
    const raw = await request.newContext({
      baseURL: API_BASE_URL,
      extraHTTPHeaders: { Authorization: `Bearer ${accessTokenFor(role)}` },
    });
    return new WmsApi(raw);
  }

  private async json<T>(response: Awaited<ReturnType<APIRequestContext['get']>>): Promise<T> {
    expect(response.ok(), `${response.url()} -> ${response.status()} ${await response.text()}`).toBe(true);
    return (await response.json()) as T;
  }

  map(): Promise<Location[]> {
    return this.raw.get('/api/v1/locations/').then((r) => this.json<Location[]>(r));
  }

  summary(): Promise<WarehouseSummary> {
    return this.raw.get('/api/v1/dashboard/summary/').then((r) => this.json<WarehouseSummary>(r));
  }

  shuttles(): Promise<Shuttle[]> {
    return this.raw.get('/api/v1/shuttles/').then((r) => this.json<Shuttle[]>(r));
  }

  async inStock(palletNumber: string): Promise<Pallet | undefined> {
    const page = await this.raw
      .get('/api/v1/pallets/', { params: { status: 'stored', search: palletNumber } })
      .then((r) => this.json<{ results: Pallet[] }>(r));
    return page.results.find((pallet) => pallet.pallet_number === palletNumber);
  }

  /** A random free storage location (random so reruns don't always hit the same cell). */
  async freeLocation(): Promise<string> {
    const free = (await this.map()).filter((cell) => cell.kind === 'storage' && !cell.is_occupied);
    if (free.length === 0) throw new Error('The warehouse is full; run seed/reset before testing.');
    return free[Math.floor(Math.random() * free.length)]!.code;
  }

  load(input: LoadPalletRequest): Promise<Pallet> {
    return this.raw.post('/api/v1/pallets/', { data: input }).then((r) => this.json<Pallet>(r));
  }

  unload(palletId: number) {
    return this.raw.post(`/api/v1/pallets/${palletId}/unload/`);
  }

  dispose(): Promise<void> {
    return this.raw.dispose();
  }
}

export interface PalletData {
  palletNumber: string;
  barcode: string;
  product: string;
  quantity: number;
  location: string;
}

export function newPalletData(location: string, overrides: Partial<PalletData> = {}): PalletData {
  const suffix = uniqueSuffix();
  return {
    palletNumber: `E2E-${suffix}`,
    barcode: `E2E${suffix}`,
    product: `E2E widgets ${suffix}`,
    quantity: 42,
    location,
    ...overrides,
  };
}

/**
 * Stock created by a test is tracked and unloaded afterwards, so the suite is
 * repeatable against the same database and never fills the warehouse.
 */
export class StockHelper {
  private readonly created = new Set<string>();

  constructor(readonly api: WmsApi) {}

  freeLocation(): Promise<string> {
    return this.api.freeLocation();
  }

  /** Data for a pallet the test will load through the UI (tracked for cleanup). */
  async plan(overrides: Partial<PalletData> = {}): Promise<PalletData> {
    const data = newPalletData(overrides.location ?? (await this.freeLocation()), overrides);
    this.created.add(data.palletNumber);
    return data;
  }

  /** Load directly through the API (test preconditions, "another session"). */
  async load(overrides: Partial<PalletData> = {}): Promise<Pallet> {
    const data = await this.plan(overrides);
    return this.api.load({
      pallet_number: data.palletNumber,
      barcode: data.barcode,
      product_name: data.product,
      quantity: data.quantity,
      location: data.location,
    });
  }

  async cleanup(): Promise<void> {
    for (const palletNumber of this.created) {
      const pallet = await this.api.inStock(palletNumber);
      if (pallet) await this.api.unload(pallet.id);
    }
  }
}
