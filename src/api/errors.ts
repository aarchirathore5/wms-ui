import { z } from 'zod';

/** The API's uniform error envelope (see wms-api core/exceptions.py). */
const errorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.array(z.string())).optional(),
  }),
});

const FALLBACK_MESSAGES: Record<number, string> = {
  0: 'Cannot reach the server. Check your connection and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  404: 'Not found.',
  429: 'Too many attempts. Please wait a moment and try again.',
};

export class ApiError extends Error {
  override readonly name = 'ApiError';

  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Readonly<Record<string, string[]>> = {},
  ) {
    super(message);
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  /**
   * Client errors are deterministic: retrying the same request will not help.
   * `server_unavailable` comes from waitForServer, which has already retried for 90 s.
   */
  get isRetryable(): boolean {
    if (this.code === 'server_unavailable') return false;
    return this.status === 0 || this.status === 429 || this.status >= 500;
  }

  static network(): ApiError {
    return new ApiError(0, 'network_error', FALLBACK_MESSAGES[0]!);
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null);
    const parsed = errorEnvelopeSchema.safeParse(body);
    if (parsed.success) {
      const { code, message, fields } = parsed.data.error;
      return new ApiError(response.status, code, message, fields);
    }
    const message =
      FALLBACK_MESSAGES[response.status] ??
      `The server responded with an unexpected error (${response.status}).`;
    return new ApiError(response.status, 'unexpected_response', message);
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Something went wrong.';
}
