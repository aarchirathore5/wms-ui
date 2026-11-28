import { IconArrowsExchange, IconCircleCheck, IconPackage } from '@tabler/icons-react';
import { memo } from 'react';

import type { Location } from '@/api/types';

import { CELL_STATE_LABEL, cellAccessibleName, cellState, type CellState } from '../grid';
import classes from './WarehouseGrid.module.css';

const ICONS: Record<CellState, typeof IconPackage> = {
  transfer: IconArrowsExchange,
  free: IconCircleCheck,
  occupied: IconPackage,
};

interface LocationCellProps {
  location: Location;
  selected: boolean;
  onSelect: (code: string) => void;
}

/**
 * One grid cell. Memoised: the map re-polls every few seconds, and thanks to
 * React Query's structural sharing unchanged cells keep the same object
 * identity, so only cells whose data actually changed re-render.
 */
export const LocationCell = memo(function LocationCell({ location, selected, onSelect }: LocationCellProps) {
  const state = cellState(location);
  const Icon = ICONS[state];
  const caption = state === 'occupied' ? location.pallet?.pallet_number : CELL_STATE_LABEL[state];

  return (
    <button
      type="button"
      className={classes.cell}
      data-state={state}
      data-selected={selected || undefined}
      data-testid={`cell-${location.code}`}
      aria-label={cellAccessibleName(location)}
      aria-pressed={selected}
      onClick={() => onSelect(location.code)}
    >
      <span className={classes.code}>{location.code}</span>
      <Icon size={18} className={classes.icon} aria-hidden />
      <span className={classes.caption}>{caption}</span>
    </button>
  );
});
