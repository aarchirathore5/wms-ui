import { Card, Group, RingProgress, SimpleGrid, Text } from '@mantine/core';
import type { ReactNode } from 'react';

import type { WarehouseSummary } from '@/api/types';
import { formatNumber } from '@/lib/format';

function Stat({ label, value, hint, testId, extra }: {
  label: string;
  value: string;
  hint?: string;
  testId: string;
  extra?: ReactNode;
}) {
  return (
    <Card withBorder padding="md">
      <Group justify="space-between" wrap="nowrap">
        <div>
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
            {label}
          </Text>
          <Text fz={28} fw={700} data-testid={testId}>
            {value}
          </Text>
          {hint && (
            <Text size="xs" c="dimmed">
              {hint}
            </Text>
          )}
        </div>
        {extra}
      </Group>
    </Card>
  );
}

export function StatCards({ summary }: { summary: WarehouseSummary }) {
  return (
    <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
      <Stat
        label="Occupied"
        value={formatNumber(summary.occupied)}
        hint={`of ${summary.capacity} storage locations`}
        testId="stat-occupied"
        extra={
          <RingProgress
            size={64}
            thickness={7}
            roundCaps
            sections={[{ value: summary.utilisation_percent, color: 'red' }]}
            label={
              <Text ta="center" size="xs" fw={700}>
                {Math.round(summary.utilisation_percent)}%
              </Text>
            }
            aria-label={`${summary.utilisation_percent}% utilised`}
          />
        }
      />
      <Stat label="Free" value={formatNumber(summary.free)} hint="storage locations" testId="stat-free" />
      <Stat
        label="Units in stock"
        value={formatNumber(summary.total_units)}
        hint={`${summary.distinct_products} distinct products`}
        testId="stat-units"
      />
      <Stat
        label="Today"
        value={`${summary.loads_today} / ${summary.unloads_today}`}
        hint="loads / unloads"
        testId="stat-today"
      />
    </SimpleGrid>
  );
}
