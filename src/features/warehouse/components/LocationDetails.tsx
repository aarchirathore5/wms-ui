import {
  Badge,
  Button,
  Group,
  Loader,
  SimpleGrid,
  Stack,
  Text,
  Timeline,
  Title,
} from '@mantine/core';
import { IconArrowBarToDown, IconArrowBarUp, IconPackageExport, IconPlus } from '@tabler/icons-react';
import type { ReactNode } from 'react';

import type { Location, Pallet } from '@/api/types';
import { useAuth } from '@/auth/context';
import { formatDateTime, formatDuration, formatNumber } from '@/lib/format';

import { usePalletDetail } from '../api';
import { CELL_STATE_LABEL, cellState } from '../grid';

const STATE_COLOR = { free: 'green', occupied: 'red', transfer: 'blue' } as const;

interface LocationDetailsProps {
  location: Location | undefined;
  /** The shuttle is unavailable: show the actions, but disabled. */
  operationsPaused: boolean;
  onLoadHere: (code: string) => void;
  onUnload: (pallet: Pallet) => void;
}

export function LocationDetails({ location, operationsPaused, onLoadHere, onUnload }: LocationDetailsProps) {
  const { can } = useAuth();
  const canOperate = can('operate_stock');

  if (!location) {
    return (
      <Text c="dimmed" size="sm">
        Select a location on the map to see its details.
      </Text>
    );
  }

  const state = cellState(location);
  return (
    <Stack gap="md" data-testid="location-details">
      <Group justify="space-between">
        <Title order={3}>Location {location.code}</Title>
        <Badge color={STATE_COLOR[state]} variant="light" size="lg">
          {CELL_STATE_LABEL[state]}
        </Badge>
      </Group>

      {state === 'transfer' && (
        <Text size="sm">
          A1 is where pallets enter and leave the warehouse. The shuttle palletises loads here
          and returns unloaded pallets here; it never stores a pallet.
        </Text>
      )}

      {state === 'free' && (
        <>
          <Text size="sm">This storage location is free.</Text>
          {canOperate && (
            <Button
              leftSection={<IconPlus size={16} />}
              disabled={operationsPaused}
              onClick={() => onLoadHere(location.code)}
            >
              Load pallet here
            </Button>
          )}
        </>
      )}

      {state === 'occupied' && location.pallet && (
        <PalletSummary pallet={location.pallet}>
          {canOperate && (
            <Button
              color="red"
              variant="light"
              leftSection={<IconPackageExport size={16} />}
              disabled={operationsPaused}
              onClick={() => onUnload(location.pallet!)}
            >
              Unload to A1
            </Button>
          )}
        </PalletSummary>
      )}
    </Stack>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text size="sm" style={{ overflowWrap: 'anywhere' }}>
        {children}
      </Text>
    </div>
  );
}

function PalletSummary({ pallet, children }: { pallet: Pallet; children?: ReactNode }) {
  const detail = usePalletDetail(pallet.id);

  return (
    <Stack gap="md">
      <SimpleGrid cols={2} spacing="sm" verticalSpacing="sm">
        <Field label="Pallet number">{pallet.pallet_number}</Field>
        <Field label="Barcode">{pallet.barcode}</Field>
        <Field label="Product">{pallet.product_name}</Field>
        <Field label="Quantity">{formatNumber(pallet.quantity)}</Field>
        <Field label="Loaded">{formatDateTime(pallet.loaded_at)}</Field>
        <Field label="In storage for">{formatDuration(pallet.loaded_at)}</Field>
      </SimpleGrid>
      {children}
      <div>
        <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb="xs">
          Movement history
        </Text>
        {detail.isPending ? (
          <Loader size="sm" />
        ) : detail.isError ? (
          <Text size="sm" c="red">
            Could not load movement history.
          </Text>
        ) : (
          <Timeline bulletSize={22} lineWidth={2}>
            {detail.data.movements.map((movement) => (
              <Timeline.Item
                key={movement.id}
                bullet={
                  movement.kind === 'load' ? (
                    <IconArrowBarToDown size={12} />
                  ) : (
                    <IconArrowBarUp size={12} />
                  )
                }
                title={
                  movement.kind === 'load'
                    ? `Loaded A1 → ${movement.location}`
                    : `Unloaded ${movement.location} → A1`
                }
              >
                <Text size="xs" c="dimmed">
                  {formatDateTime(movement.occurred_at)} · {movement.actor ?? 'system'} ·{' '}
                  {movement.shuttle}
                </Text>
              </Timeline.Item>
            ))}
          </Timeline>
        )}
      </div>
    </Stack>
  );
}
