import { Group, Skeleton, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconArrowBarToDown, IconArrowBarUp } from '@tabler/icons-react';

import { Panel } from '@/components/Panel';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { useNow } from '@/hooks/useNow';
import { formatRelative } from '@/lib/format';

import { useRecentMovements } from '../api';

export function ActivityFeed() {
  const movements = useRecentMovements();
  const now = useNow(30_000);

  return (
    <Panel title="Recent activity">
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
                <ThemeIcon variant="light" color="slate" size="md" radius="xs" aria-hidden>
                  {isLoad ? <IconArrowBarToDown size={14} /> : <IconArrowBarUp size={14} />}
                </ThemeIcon>
                <div>
                  <Text size="sm">
                    <Text span inherit ff="monospace" fw={500}>
                      {movement.pallet_number}
                    </Text>{' '}
                    {isLoad ? 'loaded into' : 'unloaded from'}{' '}
                    <Text span inherit ff="var(--wms-font-condensed)" fw={600}>
                      {movement.location}
                    </Text>
                  </Text>
                  <Text size="xs" c="dimmed">
                    {movement.product_name} · {movement.actor ?? 'system'} ·{' '}
                    <Text span inherit style={{ whiteSpace: 'nowrap' }}>
                      {formatRelative(movement.occurred_at, now)}
                    </Text>
                  </Text>
                </div>
              </Group>
            );
          })}
        </Stack>
      )}
    </Panel>
  );
}
