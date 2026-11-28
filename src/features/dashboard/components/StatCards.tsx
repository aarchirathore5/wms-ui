import { Card, Group, SimpleGrid, Text } from '@mantine/core';
import { IconArrowBarToDown, IconArrowBarUp } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import type { WarehouseSummary } from '@/api/types';
import { formatDateTime, formatDuration, formatNumber } from '@/lib/format';

import classes from './StatCards.module.css';

function Readout({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className={classes.readout}>
      <Text className={classes.label}>{label}</Text>
      {children}
      {hint && (
        <Text size="xs" c="dimmed" mt={4}>
          {hint}
        </Text>
      )}
    </div>
  );
}

/** The warehouse itself, drawn as a meter: one segment per storage bay. */
function BayMeter({ occupied, capacity }: { occupied: number; capacity: number }) {
  return (
    <div className={classes.meter} role="img" aria-label={`${occupied} of ${capacity} bays occupied`}>
      {Array.from({ length: capacity }, (_, index) => (
        <span key={index} className={classes.segment} data-filled={index < occupied || undefined} />
      ))}
    </div>
  );
}

/** One readout strip instead of four floating cards: the numbers an auditor checks first. */
export function StatCards({ summary }: { summary: WarehouseSummary }) {
  const oldest = summary.oldest_pallet;
  return (
    <Card padding={0}>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing={0} className={classes.strip}>
        <Readout label="Occupied" hint={`of ${summary.capacity} bays · ${Math.round(summary.utilisation_percent)}%`}>
          <Text className={classes.value} data-testid="stat-occupied">
            {formatNumber(summary.occupied)}
          </Text>
          <BayMeter occupied={summary.occupied} capacity={summary.capacity} />
        </Readout>

        <Readout label="Free" hint="bays ready for a pallet">
          <Text className={classes.value} data-testid="stat-free">
            {formatNumber(summary.free)}
          </Text>
        </Readout>

        <Readout label="Moves today">
          <Group gap="md" wrap="wrap" data-testid="stat-today">
            <Group gap={6} wrap="nowrap" align="baseline">
              <IconArrowBarToDown size={18} aria-hidden className={classes.moveIcon} />
              <Text className={classes.value}>{formatNumber(summary.loads_today)}</Text>
              <Text size="sm">loaded</Text>
            </Group>
            <Group gap={6} wrap="nowrap" align="baseline">
              <IconArrowBarUp size={18} aria-hidden className={classes.moveIcon} />
              <Text className={classes.value}>{formatNumber(summary.unloads_today)}</Text>
              <Text size="sm">unloaded</Text>
            </Group>
          </Group>
        </Readout>

        <Readout
          label="Oldest pallet"
          hint={
            oldest ? (
              <>
                <Text span inherit ff="monospace" c="var(--wms-ink)">
                  {oldest.pallet_number}
                </Text>{' '}
                at <b>{oldest.location}</b> · since {formatDateTime(oldest.loaded_at)}
              </>
            ) : undefined
          }
        >
          <Text className={classes.value} data-testid="stat-oldest">
            {oldest ? formatDuration(oldest.loaded_at) : 'Empty'}
          </Text>
        </Readout>
      </SimpleGrid>
    </Card>
  );
}
