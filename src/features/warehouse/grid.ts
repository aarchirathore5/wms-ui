/** Pure, framework-free helpers for the warehouse grid (unit tested in grid.test.ts). */
import type { Location } from '@/api/types';

export const COLUMNS = ['A', 'B', 'C', 'D', 'E'] as const;
export const ROWS = [1, 2, 3, 4, 5] as const;
export const TRANSFER_POINT = 'A1';

export type CellState = 'transfer' | 'free' | 'occupied';

export function cellState(location: Location): CellState {
  if (location.kind === 'transfer') return 'transfer';
  return location.is_occupied ? 'occupied' : 'free';
}

export const CELL_STATE_LABEL: Record<CellState, string> = {
  transfer: 'Transfer point',
  free: 'Free',
  occupied: 'Occupied',
};

/** Accessible name for a cell; colour is never the only carrier of meaning. */
export function cellAccessibleName(location: Location): string {
  const state = cellState(location);
  if (state === 'occupied' && location.pallet) {
    return `${location.code}, occupied by pallet ${location.pallet.pallet_number}`;
  }
  return `${location.code}, ${CELL_STATE_LABEL[state].toLowerCase()}`;
}

/**
 * Split a pallet number for narrow bays: the `tail` (last 4 characters) is what
 * tells neighbouring pallets apart ("PLT-01016" vs "PLT-01017"), so small
 * screens show only "…1016". Short numbers are kept whole.
 */
export function splitPalletNumber(palletNumber: string, tailLength = 4): { head: string; tail: string } {
  if (palletNumber.length <= tailLength + 2) return { head: '', tail: palletNumber };
  return { head: palletNumber.slice(0, -tailLength), tail: palletNumber.slice(-tailLength) };
}

export function indexByCode(locations: readonly Location[]): ReadonlyMap<string, Location> {
  return new Map(locations.map((location) => [location.code, location]));
}

export interface OccupancyCounts {
  capacity: number;
  occupied: number;
  free: number;
}

export function occupancyCounts(locations: readonly Location[]): OccupancyCounts {
  const storage = locations.filter((location) => location.kind === 'storage');
  const occupied = storage.filter((location) => location.is_occupied).length;
  return { capacity: storage.length, occupied, free: storage.length - occupied };
}

export function freeStorageCodes(locations: readonly Location[]): string[] {
  return locations
    .filter((location) => location.kind === 'storage' && !location.is_occupied)
    .map((location) => location.code);
}

/** Heading for the panel or drawer that hosts the details. */
export function locationTitle(location: Location | undefined): string {
  return location ? `Location ${location.code}` : 'Location details';
}

/** Normalise a `?location=` search param; anything that is not a grid cell becomes null. */
export function parseLocationCode(value: string | null): string | null {
  if (!value) return null;
  const code = value.trim().toUpperCase();
  return /^[A-E][1-5]$/.test(code) ? code : null;
}
