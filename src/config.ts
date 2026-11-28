/** Base URL of the Django API, without a trailing slash. */
export const API_BASE_URL: string = __API_BASE_URL__;

/**
 * The brief requires changes from other sessions to appear within 5 s.
 * Polling every 3 s leaves headroom for request latency.
 */
export const LIVE_POLL_INTERVAL_MS = 3_000;
export const SLOW_POLL_INTERVAL_MS = 10_000;
