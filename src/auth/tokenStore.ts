import { z } from 'zod';

/**
 * Persistent JWT storage with a subscribe/getSnapshot interface, so React can
 * read it through `useSyncExternalStore` and every tab stays in sync.
 *
 * Trade-off (documented in DESIGN.md): tokens live in localStorage so a page
 * reload keeps the session. That is readable by injected script, so the UI
 * never renders untrusted HTML, access tokens are short-lived (15 min), and
 * refresh tokens rotate and are revoked server-side on logout, password reset
 * and deactivation. An httpOnly-cookie design would need the UI and API on the
 * same site, which the free hosting setup does not provide.
 */
const STORAGE_KEY = 'wms.session';

const tokensSchema = z.object({ access: z.string().min(1), refresh: z.string().min(1) });
export type Tokens = z.infer<typeof tokensSchema>;

type Listener = () => void;

function readStorage(): Tokens | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = tokensSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null; // corrupted value or storage disabled: behave as logged out
  }
}

class TokenStore {
  #tokens: Tokens | null = readStorage();
  readonly #listeners = new Set<Listener>();

  constructor() {
    // Another tab logged in, refreshed or logged out.
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        this.#tokens = readStorage();
        this.#emit();
      }
    });
  }

  /** Stable snapshot (same object until it changes), as useSyncExternalStore requires. */
  readonly getSnapshot = (): Tokens | null => this.#tokens;

  readonly subscribe = (listener: Listener): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  set(tokens: Tokens): void {
    this.#tokens = tokens;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    this.#emit();
  }

  clear(): void {
    if (this.#tokens === null) return;
    this.#tokens = null;
    window.localStorage.removeItem(STORAGE_KEY);
    this.#emit();
  }

  #emit(): void {
    this.#listeners.forEach((listener) => listener());
  }
}

export const tokenStore = new TokenStore();
