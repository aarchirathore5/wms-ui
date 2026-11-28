import { createContext, useContext } from 'react';

import type { Capability, CurrentUser, LoginRequest } from '@/api/types';

export type AuthStatus = 'anonymous' | 'loading' | 'authenticated' | 'error';

export interface AuthContextValue {
  status: AuthStatus;
  user: CurrentUser | null;
  /** Capability check driven by the server's `/auth/me/` response: no role logic in the UI. */
  can: (capability: Capability) => boolean;
  login: (credentials: LoginRequest) => Promise<CurrentUser>;
  logout: () => Promise<void>;
  retry: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
