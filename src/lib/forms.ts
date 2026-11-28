import type { UseFormReturnType } from '@mantine/form';
import type { z } from 'zod';

import { ApiError } from '@/api/errors';

/**
 * Adapt a zod schema to Mantine's `validate` option: the first issue per
 * field becomes that field's error message.
 */
export function zodValidator(schema: z.ZodType) {
  return (values: unknown): Record<string, string> => {
    const result = schema.safeParse(values);
    if (result.success) return {};
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.');
      errors[key] ??= issue.message;
    }
    return errors;
  };
}

/**
 * Show server-side field errors (HTTP 400/409 with `error.fields`) next to the
 * matching inputs. Returns true when at least one known field was mapped, so
 * the caller only needs a generic alert for everything else.
 */
export function applyServerFieldErrors<Values extends Record<string, unknown>>(
  form: UseFormReturnType<Values>,
  error: unknown,
): boolean {
  if (!(error instanceof ApiError)) return false;
  const known = Object.entries(error.fields).filter(([field]) => field in form.getValues());
  if (known.length === 0) return false;
  form.setErrors(Object.fromEntries(known.map(([field, messages]) => [field, messages[0]])));
  return true;
}
