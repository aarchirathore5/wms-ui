import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ApiError } from './errors';

// The module keeps state (last successful check), so each test imports a fresh copy.
async function load() {
  vi.resetModules();
  return import('./serverWake');
}

const up = () => Promise.resolve(new Response('{}', { status: 200 }));
const down = () => Promise.resolve(new Response('', { status: 503 }));
const unreachable = () => Promise.reject(new TypeError('Failed to fetch'));

describe('waitForServer', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('resolves on the first healthy answer and trusts it for a minute', async () => {
    fetchMock.mockImplementation(up);
    const { waitForServer } = await load();

    await waitForServer();
    await waitForServer();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]![0]).toMatch(/\/health\/$/);
  });

  it('keeps asking until the server is up', async () => {
    fetchMock.mockImplementationOnce(unreachable).mockImplementationOnce(down).mockImplementation(up);
    const { waitForServer } = await load();

    const ready = waitForServer();
    await vi.advanceTimersByTimeAsync(6_000);
    await ready;

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('shares one check between concurrent callers', async () => {
    fetchMock.mockImplementationOnce(down).mockImplementation(up);
    const { waitForServer } = await load();

    const both = Promise.all([waitForServer(), waitForServer()]);
    await vi.advanceTimersByTimeAsync(3_000);
    await both;

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('gives up after about 90 seconds with an error that is not retried', async () => {
    fetchMock.mockImplementation(unreachable);
    const { waitForServer } = await load();

    const ready = waitForServer();
    const outcome = expect(ready).rejects.toMatchObject({ code: 'server_unavailable' });
    await vi.advanceTimersByTimeAsync(90_000);
    await outcome;

    const error = await ready.catch((caught: unknown) => caught);
    expect((error as ApiError).isRetryable).toBe(false);
  });
});
