import { Button, Loader, SimpleGrid, Stack, Text, Timeline, Title } from '@mantine/core';
import { IconArrowBarToDown, IconArrowBarUp, IconPackageExport, IconPlus } from '@tabler/icons-react';
import { type ReactNode, useEffect, useRef } from 'react';

import type { Location, Pallet } from '@/api/types';
import { useAuth } from '@/auth/context';
import { formatDateTime, formatDuration, formatNumber } from '@/lib/format';

import { usePalletDetail } from '../api';
import { cellState } from '../grid';
import { StateTag } from './MapLegend';

interface LocationDetailsProps {
  location: Location | undefined;
  /** The shuttle is unavailable: show the actions, but disabled. */
  operationsPaused: boolean;
  onLoadHere: (code: string) => void;
  onUnload: (pallet: Pallet) => void;
  /** Return focus to "Unload to A1" (after backing out of an in-drawer confirmation). */
  autoFocusUnload?: boolean;
}

export function LocationDetails({
  location,
  operationsPaused,
  onLoadHere,
  onUnload,
  autoFocusUnload = false,
}: LocationDetailsProps) {
  const { can } = useAuth();
  const canOperate = can('operate_stock');
  const unloadRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (autoFocusUnload) unloadRef.current?.focus();
  }, [autoFocusUnload]);

  if (!location) {
    return (
      <Text c="dimmed" size="sm">
        Select a bay on the map to see its pallet, history and actions.
      </Text>
    );
  }

  const state = cellState(location);
  return (
    <Stack gap="md" data-testid="location-details">
      <StateTag state={state} />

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
              ref={unloadRef}
              variant="default"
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
        <Field label="Pallet number">
          <Text span inherit ff="monospace" fw={500}>
            {pallet.pallet_number}
          </Text>
        </Field>
        <Field label="Barcode">
          <Text span inherit ff="monospace">
            {pallet.barcode}
          </Text>
        </Field>
        <Field label="Product">{pallet.product_name}</Field>
        <Field label="Quantity">{formatNumber(pallet.quantity)}</Field>
        <Field label="Loaded">{formatDateTime(pallet.loaded_at)}</Field>
        <Field label="In storage for">{formatDuration(pallet.loaded_at)}</Field>
      </SimpleGrid>
      {children}
      <div>
        <Title order={3} mb="xs">
          Movement history
        </Title>
        {detail.isPending ? (
          <Loader size="sm" />
        ) : detail.isError ? (
          <Text size="sm" c="red">
            Could not load movement history.
          </Text>
        ) : (
          <Timeline bulletSize={22} lineWidth={2} color="slate">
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
