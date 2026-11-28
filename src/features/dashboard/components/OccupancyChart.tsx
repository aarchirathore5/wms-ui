import { BarChart } from '@mantine/charts';
import { Card, Group, SegmentedControl, Skeleton, Table, Text, Title } from '@mantine/core';
import { useMemo, useState } from 'react';

import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { formatDayLabel } from '@/lib/format';

import { HISTORY_DAYS, useOccupancyHistory } from '../api';

type View = 'chart' | 'table';

export function OccupancyChart() {
  const history = useOccupancyHistory(HISTORY_DAYS);
  const [view, setView] = useState<View>('chart');

  const rows = useMemo(
    () =>
      (history.data ?? []).map((day) => ({
        ...day,
        label: day.is_today ? `${formatDayLabel(day.date)} (live)` : formatDayLabel(day.date),
      })),
    [history.data],
  );
  const capacity = rows[0]?.capacity ?? 24;

  return (
    <Card withBorder padding="md" h="100%">
      <Group justify="space-between" mb="sm">
        <Title order={4}>Occupancy, last {HISTORY_DAYS} days</Title>
        <SegmentedControl
          size="xs"
          value={view}
          onChange={(value) => setView(value as View)}
          data={[
            { label: 'Chart', value: 'chart' },
            { label: 'Table', value: 'table' },
          ]}
          aria-label="Display occupancy history as"
        />
      </Group>

      {history.isPending ? (
        <Skeleton h={260} />
      ) : history.isError ? (
        <QueryErrorAlert error={history.error} onRetry={() => void history.refetch()} />
      ) : view === 'chart' ? (
        <BarChart
          h={260}
          data={rows}
          dataKey="label"
          type="stacked"
          withLegend
          yAxisProps={{ domain: [0, capacity], allowDecimals: false }}
          series={[
            { name: 'occupied', label: 'Occupied', color: 'red.6' },
            { name: 'free', label: 'Free', color: 'green.6' },
          ]}
        />
      ) : (
        <Table striped data-testid="history-table">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Day</Table.Th>
              <Table.Th ta="right">Occupied</Table.Th>
              <Table.Th ta="right">Free</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row) => (
              <Table.Tr key={row.date}>
                <Table.Td>{row.label}</Table.Td>
                <Table.Td ta="right">{row.occupied}</Table.Td>
                <Table.Td ta="right">{row.free}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      <Text size="xs" c="dimmed" mt="sm">
        Each bar is the warehouse state at the end of that day (23:59, warehouse time zone).
        Today&apos;s bar is the live state and always matches the map. Values are computed from
        every pallet&apos;s load and unload timestamps.
      </Text>
    </Card>
  );
}
