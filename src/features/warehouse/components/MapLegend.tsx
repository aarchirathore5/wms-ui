import { Group, Text } from '@mantine/core';

import type { CellState } from '../grid';
import classes from './WarehouseGrid.module.css';

const ITEMS: ReadonlyArray<{ state: CellState; label: string; hint: string }> = [
  { state: 'free', label: 'Free', hint: 'green, check icon' },
  { state: 'occupied', label: 'Occupied', hint: 'red, box icon + pallet number' },
  { state: 'transfer', label: 'A1 transfer point', hint: 'blue hatched, not storage' },
];

export function MapLegend() {
  return (
    <Group gap="lg" wrap="wrap" aria-label="Map legend" role="list">
      {ITEMS.map(({ state, label, hint }) => (
        <Group key={state} gap={6} wrap="nowrap" role="listitem">
          <span className={`${classes.cell} ${classes.swatch}`} data-state={state} aria-hidden />
          <Text size="sm">
            {label}{' '}
            <Text span size="xs" c="dimmed">
              ({hint})
            </Text>
          </Text>
        </Group>
      ))}
    </Group>
  );
}
