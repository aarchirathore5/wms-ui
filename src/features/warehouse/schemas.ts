import { z } from 'zod';

/**
 * Client-side mirror of the API's load validation, for instant feedback.
 * The API remains the source of truth (it also checks warehouse state).
 */
export const MAX_QUANTITY = 100_000;

export const loadPalletSchema = z.object({
  pallet_number: z
    .string()
    .trim()
    .min(1, 'Pallet number is required')
    .regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/, 'Use 1–32 letters, digits or hyphens'),
  barcode: z
    .string()
    .trim()
    .min(1, 'Barcode is required')
    .regex(/^[A-Za-z0-9-]{4,64}$/, 'Use 4–64 letters, digits or hyphens'),
  product_name: z.string().trim().min(1, 'Product name is required').max(120, 'At most 120 characters'),
  quantity: z
    .number('Quantity is required')
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(MAX_QUANTITY, `Quantity must be at most ${MAX_QUANTITY.toLocaleString()}`),
  location: z.string().min(1, 'Choose a destination location'),
});

export type LoadPalletValues = z.input<typeof loadPalletSchema>;
