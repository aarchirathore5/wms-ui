import { describe, expect, it } from 'vitest';

import type { Location, Pallet } from '@/api/types';

import {
  cellAccessibleName,
  cellState,
  freeStorageCodes,
  occupancyCounts,
  parseLocationCode,
  splitPalletNumber,
} from './grid';

const pallet = { pallet_number: 'PLT-1' } as Pallet;

function cell(code: string, occupied = false): Location {
  return {
    code,
    column: code[0]!,
    row: Number(code[1]),
    kind: code === 'A1' ? 'transfer' : 'storage',
    is_occupied: occupied,
    pallet: occupied ? pallet : null,
  };
}

describe('grid helpers', () => {
  const cells = [cell('A1'), cell('B1', true), cell('C1'), cell('D1', true)];

  it('derives the cell state, treating A1 as the transfer point', () => {
    expect(cells.map(cellState)).toEqual(['transfer', 'occupied', 'free', 'occupied']);
  });

  it('counts only storage locations towards capacity', () => {
    expect(occupancyCounts(cells)).toEqual({ capacity: 3, occupied: 2, free: 1 });
  });

  it('lists free storage codes, never the transfer point', () => {
    expect(freeStorageCodes(cells)).toEqual(['C1']);
  });

  it('describes cells in words for assistive technology', () => {
    expect(cellAccessibleName(cell('B1', true))).toBe('B1, occupied by pallet PLT-1');
    expect(cellAccessibleName(cell('C1'))).toBe('C1, free');
    expect(cellAccessibleName(cell('A1'))).toBe('A1, transfer point');
  });

  it.each([
    ['b2', 'B2'],
    [' e5 ', 'E5'],
    ['F1', null],
    ['A6', null],
    ['', null],
    [null, null],
  ])('parseLocationCode(%j) -> %j', (input, expected) => {
    expect(parseLocationCode(input)).toBe(expected);
  });
});

describe('splitPalletNumber', () => {
  it.each([
    ['PLT-01016', { head: 'PLT-0', tail: '1016' }],
    ['E2E-MWZEBM501FK', { head: 'E2E-MWZEBM5', tail: '01FK' }],
    ['PLT-1', { head: '', tail: 'PLT-1' }], // short numbers stay whole
    ['AB1234', { head: '', tail: 'AB1234' }],
  ])('%s', (input, expected) => {
    expect(splitPalletNumber(input)).toEqual(expected);
  });

  it('keeps the whole number when the parts are joined', () => {
    const { head, tail } = splitPalletNumber('PLT-010120');
    expect(head + tail).toBe('PLT-010120');
  });
});
