import { Button, Center, Stack, Text, Title } from '@mantine/core';
import { Navigate, Outlet, useLocation } from 'react-router';

import { useServerWaking } from '@/api/serverWake';
import type { Capability } from '@/api/types';
import { FullPageLoader } from '@/components/FullPageLoader';
import { ForbiddenPage } from '@/pages/ForbiddenPage';

import { useAuth } from './context';

/** Route guard: renders child routes only for an authenticated user. */
export function RequireAuth() {
  const { status, retry, logout } = useAuth();
  const location = useLocation();
  const waking = useServerWaking();

  switch (status) {
    case 'loading':
      return (
        <FullPageLoader
          label={waking ? 'Waking up the server, this can take up to a minute…' : 'Restoring your session…'}
        />
      );
    case 'anonymous':
      // Remember where the user was going so login can send them back there.
      return <Navigate to="/login" replace state={{ from: location }} />;
    case 'error':
      return (
        <Center h="100dvh" p="md">
          <Stack align="center" gap="sm">
            <Title order={3}>We couldn&apos;t reach the server</Title>
            <Text c="dimmed" ta="center">
              Your session is saved. Check your connection and try again.
            </Text>
            <Button onClick={retry}>Try again</Button>
            <Button variant="subtle" onClick={() => void logout()}>
              Sign out
            </Button>
          </Stack>
        </Center>
      );
    case 'authenticated':
      return <Outlet />;
  }
}

/** Route guard: shows a 403 page unless the user has the capability (the API enforces it too). */
export function RequireCapability({ capability }: { capability: Capability }) {
  const { can } = useAuth();
  return can(capability) ? <Outlet /> : <ForbiddenPage />;
}
