import { useSyncExternalStore } from 'react';

import { API_BASE_URL } from '@/config';

import { ApiError } from './errors';

/**
 * Free hosting stops the API after ~15 idle minutes, and the first request then takes
 * 30-60 s while it starts. During that time the request fails in the browser instead of
 * waiting. waitForServer() asks GET /health/ until it answers 200 (Django is running and
 * the database responds), so sign-in can wait for the server instead of failing.
 */
const ATTEMPT_TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 3_000;
const GIVE_UP_AFTER_MS = 90_000;
/** A server that answered this recently is assumed to still be up. */
const TRUST_FOR_MS = 60_000;
/** Show the "waking up" notice only if the check takes longer than this. */
const SLOW_AFTER_MS = 3_000;

let lastUpAt = 0;
let pending: Promise<void> | null = null;
let slow = false;
const listeners = new Set<() => void>();

function setSlow(value: boolean) {
  if (slow === value) return;
  slow = value;
  listeners.forEach((listener) => listener());
}

async function isUp(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health/`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function pollUntilUp(): Promise<void> {
  const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;
  const slowTimer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
  try {
    while (!(await isUp())) {
      if (Date.now() + RETRY_DELAY_MS >= giveUpAt) {
        throw new ApiError(
          0,
          'server_unavailable',
          'The server is not responding. It may still be starting up; please try again in a minute.',
        );
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
    lastUpAt = Date.now();
  } finally {
    clearTimeout(slowTimer);
    setSlow(false);
  }
}

/** Resolves once the API is up; rejects after ~90 s. Concurrent callers share one check. */
export function waitForServer(): Promise<void> {
  if (Date.now() - lastUpAt < TRUST_FOR_MS) return Promise.resolve();
  pending ??= pollUntilUp().finally(() => {
    pending = null;
  });
  return pending;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True while a server check has been running for more than 3 s (the server is waking up). */
export function useServerWaking(): boolean {
  return useSyncExternalStore(subscribe, () => slow);
}
