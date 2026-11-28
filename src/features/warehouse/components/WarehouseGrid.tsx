import { Skeleton } from '@mantine/core';
import { Fragment } from 'react';

import type { Location } from '@/api/types';

import { COLUMNS, ROWS } from '../grid';
import { LocationCell } from './LocationCell';
import classes from './WarehouseGrid.module.css';

interface WarehouseGridProps {
  locations: ReadonlyMap<string, Location>;
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

/** The 5x5 floor plan with column (A–E) and row (1–5) axis labels. */
export function WarehouseGrid({ locations, selectedCode, onSelect }: WarehouseGridProps) {
  return (
    <div className={classes.grid} role="group" aria-label="Warehouse floor map">
      <span aria-hidden />
      {COLUMNS.map((column) => (
        <span key={column} className={classes.axisLabel} aria-hidden>
          {column}
        </span>
      ))}
      {ROWS.map((row) => (
        <Fragment key={row}>
          <span className={classes.axisLabel} aria-hidden>
            {row}
          </span>
          {COLUMNS.map((column) => {
            const code = `${column}${row}`;
            const location = locations.get(code);
            return location ? (
              <LocationCell
                key={code}
                location={location}
                selected={code === selectedCode}
                onSelect={onSelect}
              />
            ) : (
              <Skeleton key={code} className={classes.cell} />
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}
