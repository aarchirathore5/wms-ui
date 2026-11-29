import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type PropsWithChildren, useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';

import { api } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import { waitForServer } from '@/api/serverWake';
import type { Capability, CurrentUser, LoginRequest, TokenPairResponse } from '@/api/types';

import { AuthContext, type AuthContextValue, type AuthStatus } from './context';
import { tokenStore } from './tokenStore';

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const tokens = useSyncExternalStore(tokenStore.subscribe, tokenStore.getSnapshot);
  const isLoggedIn = tokens !== null;

  const me = useQuery({
    queryKey: queryKeys.me,
    queryFn: async ({ signal }) => {
      // Restoring a saved session (e.g. the next morning): let a sleeping server start first.
      if (!queryClient.getQueryData(queryKeys.me)) await waitForServer();
      return api.get<CurrentUser>('/api/v1/auth/me/', { signal });
    },
    enabled: isLoggedIn,
    staleTime: 30_000,
    // Picks up role changes or deactivation made by an admin in another session.
    refetchInterval: 30_000,
  });

  // The session ended (logout here or in another tab, or revoked tokens):
  // drop every cached response so the next user never sees stale data.
  useEffect(() => {
    if (!isLoggedIn) queryClient.removeQueries();
  }, [isLoggedIn, queryClient]);

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const data = await api.post<TokenPairResponse>('/api/v1/auth/login/', credentials, {
        auth: false,
      });
      // Seed the cache first so the app renders immediately, without a /me round trip.
      queryClient.setQueryData(queryKeys.me, data.user);
      tokenStore.set({ access: data.access, refresh: data.refresh });
      return data.user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    const refresh = tokenStore.getSnapshot()?.refresh;
    tokenStore.clear();
    if (refresh) {
      // Best effort: the local session is already gone even if this request fails.
      await api.post('/api/v1/auth/logout/', { refresh }, { auth: false }).catch(() => undefined);
    }
  }, []);

  const user = isLoggedIn ? (me.data ?? null) : null;
  const status: AuthStatus = !isLoggedIn
    ? 'anonymous'
    : user
      ? 'authenticated'
      : me.isError
        ? 'error'
        : 'loading';

  const can = useCallback(
    (capability: Capability) => user?.capabilities.includes(capability) ?? false,
    [user],
  );

  const { refetch } = me;
  const value = useMemo<AuthContextValue>(
    () => ({ status, user, can, login, logout, retry: () => void refetch() }),
    [status, user, can, login, logout, refetch],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
