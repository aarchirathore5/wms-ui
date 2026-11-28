import { Card, Skeleton, Stack, Text, ThemeIcon, Title, Group } from '@mantine/core';
import { IconArrowBarToDown, IconArrowBarUp } from '@tabler/icons-react';

import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { useNow } from '@/hooks/useNow';
import { formatRelative } from '@/lib/format';

import { useRecentMovements } from '../api';

export function ActivityFeed() {
  const movements = useRecentMovements();
  const now = useNow(30_000);

  return (
    <Card withBorder padding="md" h="100%">
      <Title order={4} mb="sm">
        Recent activity
      </Title>
      {movements.isPending ? (
        <Skeleton h={200} />
      ) : movements.isError ? (
        <QueryErrorAlert error={movements.error} />
      ) : movements.data.results.length === 0 ? (
        <Text c="dimmed" size="sm">
          No movements yet.
        </Text>
      ) : (
        <Stack gap="sm" data-testid="activity-feed">
          {movements.data.results.map((movement) => {
            const isLoad = movement.kind === 'load';
            return (
              <Group key={movement.id} gap="sm" wrap="nowrap" align="flex-start">
                <ThemeIcon variant="light" color={isLoad ? 'red' : 'green'} size="md" radius="xl">
                  {isLoad ? <IconArrowBarToDown size={14} /> : <IconArrowBarUp size={14} />}
                </ThemeIcon>
                <div>
                  <Text size="sm">
                    <b>{movement.pallet_number}</b>{' '}
                    {isLoad ? `loaded into ${movement.location}` : `unloaded from ${movement.location}`}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {movement.product_name} · {movement.actor ?? 'system'} ·{' '}
                    {formatRelative(movement.occurred_at, now)}
                  </Text>
                </div>
              </Group>
            );
          })}
        </Stack>
      )}
    </Card>
  );
}
