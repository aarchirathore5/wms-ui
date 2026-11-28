import { Group, Text } from '@mantine/core';
import { IconArrowsExchange, IconCircleCheck, IconPackage } from '@tabler/icons-react';

import { CELL_STATE_LABEL, type CellState } from '../grid';
import classes from './WarehouseGrid.module.css';

const ITEMS: ReadonlyArray<{ state: CellState; label: string; hint: string }> = [
  { state: 'free', label: 'Free', hint: 'empty bay' },
  { state: 'occupied', label: 'Occupied', hint: 'pallet number shown' },
  { state: 'transfer', label: 'Transfer point (A1)', hint: 'pallets enter and leave here' },
];

const STATE_ICON = { free: IconCircleCheck, occupied: IconPackage, transfer: IconArrowsExchange } as const;

/** A bay drawn at chip size, with its icon, so the state reads the same as on the map. */
export function StateSwatch({ state }: { state: CellState }) {
  const Icon = STATE_ICON[state];
  return (
    <span className={`${classes.cell} ${classes.swatch}`} data-state={state} aria-hidden>
      <Icon size={state === 'transfer' ? 10 : 12} stroke={2} />
    </span>
  );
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
