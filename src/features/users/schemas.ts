import { z } from 'zod';

/** Mirrors the API's policy; Django's validators (common/similar passwords) still run server-side. */
const password = z
  .string()
  .min(12, 'At least 12 characters')
  .max(128, 'At most 128 characters')
  .regex(/^\S+$/, 'Must not contain spaces');

const passwordsMatch = (values: { password: string; confirm: string }) =>
  values.password === values.confirm;
const mismatch = { message: 'Passwords do not match', path: ['confirm'] };

export const createUserSchema = z
  .object({
    username: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9_.-]{3,32}$/, '3–32 letters, digits, underscore, dot or hyphen'),
    first_name: z.string().trim().max(150),
    last_name: z.string().trim().max(150),
    role: z.enum(['auditor', 'technician'], 'Choose a role'),
    password,
    confirm: z.string(),
  })
  .refine(passwordsMatch, mismatch);
export type CreateUserValues = z.input<typeof createUserSchema>;

export const editUserSchema = z.object({
  first_name: z.string().trim().max(150),
  last_name: z.string().trim().max(150),
  role: z.enum(['auditor', 'technician']),
});
export type EditUserValues = z.input<typeof editUserSchema>;

export const resetPasswordSchema = z
  .object({ password, confirm: z.string() })
  .refine(passwordsMatch, mismatch);
export type ResetPasswordValues = z.input<typeof resetPasswordSchema>;

export const ROLE_OPTIONS = [
  { value: 'technician', label: 'Technician – loads and unloads pallets' },
  { value: 'auditor', label: 'Auditor – read-only, dashboard access' },
];
