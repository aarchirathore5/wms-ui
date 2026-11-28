import '@mantine/charts/styles.css';

import { Grid, Skeleton, Stack, Table, Text } from '@mantine/core';

import type { WarehouseSummary } from '@/api/types';
import { LiveIndicator } from '@/components/LiveIndicator';
import { PageHeader } from '@/components/PageHeader';
import { Panel } from '@/components/Panel';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { LIVE_POLL_INTERVAL_MS } from '@/config';
import { formatNumber } from '@/lib/format';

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
      <Stack gap="md">
        {summary.isPending ? (
          <Skeleton h={110} />
        ) : summary.isError && !summary.data ? (
          <QueryErrorAlert error={summary.error} onRetry={() => void summary.refetch()} />
        ) : (
          <StatCards summary={summary.data} />
        )}

        <Grid gutter="md">
          <Grid.Col span={{ base: 12, lg: 8 }}>
            <OccupancyChart />
          </Grid.Col>
          <Grid.Col span={{ base: 12, lg: 4 }}>
            {summary.data ? <StockByProduct summary={summary.data} /> : <Skeleton h={260} />}
          </Grid.Col>
        </Grid>

        {/* The inventory is the auditor's main table: give it the full width so
            every row stays on one line. */}
        <InventoryTable />
        <ActivityFeed />
      </Stack>
    </>
  );
}

function StockByProduct({ summary }: { summary: WarehouseSummary }) {
  return (
    <Panel fill title="Stock by product">
      {summary.top_products.length === 0 ? (
        <Text size="sm" c="dimmed">
          The warehouse is empty.
        </Text>
      ) : (
        <Table>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Product</Table.Th>
              <Table.Th ta="right">Units</Table.Th>
              <Table.Th ta="right">Pallets</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {summary.top_products.map((product) => (
              <Table.Tr key={product.product_name}>
                <Table.Td>{product.product_name}</Table.Td>
                <Table.Td ta="right">{formatNumber(product.units)}</Table.Td>
                <Table.Td ta="right">{formatNumber(product.pallets)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Panel>
  );
}
