import { BarChart } from '@mantine/charts';
import { SegmentedControl, Skeleton, Table, Text } from '@mantine/core';
import { useMemo, useState } from 'react';

import { Panel } from '@/components/Panel';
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
    <Panel
      fill
      title={`Occupancy, last ${HISTORY_DAYS} days`}
      actions={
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
      }
    >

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
          // One measured series on a capacity track: the free part is the
          // complement of the occupied part, so it is drawn as empty floor,
          // not as a second competing colour.
          yAxisProps={{ domain: [0, capacity], allowDecimals: false, ticks: [0, 6, 12, 18, 24] }}
          gridAxis="y"
          barProps={{ radius: 1 }}
          series={[
            { name: 'occupied', label: 'Occupied bays', color: 'var(--wms-occupied-fill)' },
            { name: 'free', label: 'Free bays', color: 'var(--wms-track)' },
          ]}
        />
      ) : (
        <Table data-testid="history-table">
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
    </Panel>
  );
}
