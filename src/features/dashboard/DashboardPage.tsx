import '@mantine/charts/styles.css';

import { Card, Grid, Skeleton, Stack, Table, Text, Title } from '@mantine/core';

import type { WarehouseSummary } from '@/api/types';
import { LiveIndicator } from '@/components/LiveIndicator';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { LIVE_POLL_INTERVAL_MS } from '@/config';
import { formatDateTime, formatDuration, formatNumber } from '@/lib/format';

import { useWarehouseSummary } from './api';
import { ActivityFeed } from './components/ActivityFeed';
import { InventoryTable } from './components/InventoryTable';
import { OccupancyChart } from './components/OccupancyChart';
import { StatCards } from './components/StatCards';

export function DashboardPage() {
  const summary = useWarehouseSummary();

  return (
    <>
      <PageHeader
        title="Auditor dashboard"
        description={
          <LiveIndicator
            updatedAt={summary.dataUpdatedAt}
            isError={summary.isError}
            intervalMs={LIVE_POLL_INTERVAL_MS}
          />
        }
      />
      <Stack gap="lg">
        {summary.isPending ? (
          <Skeleton h={110} />
        ) : summary.isError && !summary.data ? (
          <QueryErrorAlert error={summary.error} onRetry={() => void summary.refetch()} />
        ) : (
          <StatCards summary={summary.data} />
        )}

        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <OccupancyChart />
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 4 }}>
            {summary.data ? <Highlights summary={summary.data} /> : <Skeleton h={260} />}
          </Grid.Col>
        </Grid>

        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <InventoryTable />
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 4 }}>
            <ActivityFeed />
          </Grid.Col>
        </Grid>
      </Stack>
    </>
  );
}

function Highlights({ summary }: { summary: WarehouseSummary }) {
  const oldest = summary.oldest_pallet;
  return (
    <Card withBorder padding="md" h="100%">
      <Title order={4} mb="sm">
        Inspection highlights
      </Title>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        Longest-stored pallet
      </Text>
      {oldest ? (
        <Text size="sm" mb="md">
          <b>{oldest.pallet_number}</b> at <b>{oldest.location}</b> — {oldest.product_name}, stored
          for {formatDuration(oldest.loaded_at)} (since {formatDateTime(oldest.loaded_at)})
        </Text>
      ) : (
        <Text size="sm" c="dimmed" mb="md">
          The warehouse is empty.
        </Text>
      )}
      <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb={4}>
        Top products by units in stock
      </Text>
      <Table>
        <Table.Tbody>
          {summary.top_products.map((product) => (
            <Table.Tr key={product.product_name}>
              <Table.Td>{product.product_name}</Table.Td>
              <Table.Td ta="right">{formatNumber(product.units)}</Table.Td>
              <Table.Td ta="right" c="dimmed">
                {product.pallets} pal.
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  );
}
