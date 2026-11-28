import { Group, Text } from '@mantine/core';

import { CELL_STATE_LABEL, type CellState } from '../grid';
import classes from './WarehouseGrid.module.css';

const ITEMS: ReadonlyArray<{ state: CellState; label: string; hint: string }> = [
  { state: 'free', label: 'Free', hint: 'empty bay' },
  { state: 'occupied', label: 'Occupied', hint: 'one pallet in the bay' },
  { state: 'transfer', label: 'A1 transfer point', hint: 'pallets enter and leave here' },
];

/** A bay drawn at chip size, so the state reads the same as on the map. */
export function StateSwatch({ state }: { state: CellState }) {
  return <span className={`${classes.cell} ${classes.swatch}`} data-state={state} aria-hidden />;
}

/** Bay state as a small tag: the swatch plus its name (never colour alone). */
export function StateTag({ state }: { state: CellState }) {
  return (
    <Group gap={6} wrap="nowrap" data-testid="state-tag">
      <StateSwatch state={state} />
      <Text size="sm" fw={600}>
        {CELL_STATE_LABEL[state]}
      </Text>
    </Group>
  );
}

export function MapLegend() {
  return (
    <Group gap="lg" wrap="wrap" aria-label="Map legend" role="list">
      {ITEMS.map(({ state, label, hint }) => (
        <Group key={state} gap={8} wrap="nowrap" role="listitem">
          <StateSwatch state={state} />
          <Text size="sm">
            {label}{' '}
            <Text span size="sm" c="dimmed">
              · {hint}
            </Text>
          </Text>
        </Group>
      ))}
    </Group>
  );
}
