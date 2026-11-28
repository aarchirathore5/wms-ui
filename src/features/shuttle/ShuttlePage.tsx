import { Alert, Badge, Card, Group, Progress, SimpleGrid, Skeleton, Stack, Text, Title } from '@mantine/core';
import { IconBattery2, IconBatteryCharging, IconRobot } from '@tabler/icons-react';

import type { Shuttle, ShuttleStatus } from '@/api/types';
import { LiveIndicator } from '@/components/LiveIndicator';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { SLOW_POLL_INTERVAL_MS } from '@/config';
import { formatDateTime } from '@/lib/format';

import { useShuttles } from './api';

const STATUS_COLOR: Record<ShuttleStatus, string> = {
  idle: 'teal',
  charging: 'blue',
  maintenance: 'orange',
  offline: 'gray',
};

function batteryColor(percent: number): string {
  if (percent < 20) return 'red';
  if (percent < 50) return 'yellow';
  return 'teal';
}

export function ShuttlePage() {
  const shuttles = useShuttles();

  return (
    <>
      <PageHeader
        title="Shuttle status"
        description={
          <LiveIndicator
            updatedAt={shuttles.dataUpdatedAt}
            isError={shuttles.isError}
            intervalMs={SLOW_POLL_INTERVAL_MS}
          />
        }
      />
      {shuttles.isPending ? (
        <Skeleton h={180} radius="md" />
      ) : shuttles.isError && !shuttles.data ? (
        <QueryErrorAlert error={shuttles.error} onRetry={() => void shuttles.refetch()} />
      ) : shuttles.data.length === 0 ? (
        <Alert color="yellow">No shuttle is configured for this warehouse.</Alert>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          {shuttles.data.map((shuttle) => (
            <ShuttleCard key={shuttle.identifier} shuttle={shuttle} />
          ))}
        </SimpleGrid>
      )}
    </>
  );
}

function ShuttleCard({ shuttle }: { shuttle: Shuttle }) {
  const BatteryIcon = shuttle.status === 'charging' ? IconBatteryCharging : IconBattery2;
  return (
    <Card withBorder padding="lg" data-testid={`shuttle-${shuttle.identifier}`}>
      <Stack gap="md">
        <Group justify="space-between">
          <Group gap="xs">
            <IconRobot size={22} aria-hidden />
            <Title order={3}>{shuttle.identifier}</Title>
          </Group>
          <Badge color={STATUS_COLOR[shuttle.status]} variant="light" size="lg" data-testid="shuttle-status">
            {shuttle.status_label}
          </Badge>
        </Group>

        <div>
          <Group justify="space-between" mb={4}>
            <Group gap={6}>
              <BatteryIcon size={18} aria-hidden />
              <Text size="sm">Battery</Text>
            </Group>
            <Text fw={700} data-testid="shuttle-battery">
              {shuttle.battery_percent}%
            </Text>
          </Group>
          <Progress
            value={shuttle.battery_percent}
            color={batteryColor(shuttle.battery_percent)}
            size="lg"
            aria-label={`Battery ${shuttle.battery_percent}%`}
          />
        </div>

        {shuttle.is_available ? (
          <Text size="sm" c="teal">
            Available for transfers
          </Text>
        ) : (
          <Alert color="orange" title="Not accepting transfers">
            {shuttle.unavailability_reason}
          </Alert>
        )}

        <Text size="xs" c="dimmed">
          Last operation: {formatDateTime(shuttle.last_operation_at)} · Record updated:{' '}
          {formatDateTime(shuttle.updated_at)}
        </Text>
      </Stack>
    </Card>
  );
}
