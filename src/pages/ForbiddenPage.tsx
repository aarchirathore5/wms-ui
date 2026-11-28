import { Button, Center, Stack, Text, Title } from '@mantine/core';
import { IconLock } from '@tabler/icons-react';
import { Link } from 'react-router';

import { useAuth } from '@/auth/context';

export function ForbiddenPage() {
  const { user } = useAuth();
  return (
    <Center py="xl">
      <Stack align="center" gap="sm" maw={420} ta="center">
        <IconLock size={40} aria-hidden />
        <Title order={2}>You don&apos;t have access to this page</Title>
        <Text c="dimmed">
          Your role ({user?.role_label ?? 'unknown'}) does not include this feature. Ask an
          administrator if you think this is a mistake.
        </Text>
        <Button component={Link} to="/">
          Back to the warehouse map
        </Button>
      </Stack>
    </Center>
  );
}
