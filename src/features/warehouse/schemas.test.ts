import { describe, expect, it } from 'vitest';

import { zodValidator } from '@/lib/forms';

import { loadPalletSchema } from './schemas';

const validate = zodValidator(loadPalletSchema);
const valid = {
  pallet_number: 'PLT-1',
  barcode: '0123456789',
  product_name: 'Widgets',
  quantity: 5,
  location: 'B2',
};

describe('loadPalletSchema', () => {
  it('accepts a valid load', () => {
    expect(validate(valid)).toEqual({});
  });

  it.each([
    ['quantity', 0, 'at least 1'],
    ['quantity', 2.5, 'whole number'],
    ['quantity', '', 'required'],
    ['pallet_number', 'has space', 'letters, digits'],
    ['barcode', 'abc', '4–64'],
    ['product_name', '   ', 'required'],
    ['location', '', 'destination'],
  ])('rejects %s=%j with a field message', (field, value, message) => {
    const errors = validate({ ...valid, [field]: value });
    expect(Object.keys(errors)).toEqual([field]);
    expect(errors[field]).toContain(message);
  });
});
