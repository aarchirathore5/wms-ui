import { Alert, Anchor, Badge, Button, Card, Drawer, Grid, Group, Stack, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconAlertTriangle, IconPlus } from '@tabler/icons-react';
import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import type { Pallet } from '@/api/types';
import { useAuth } from '@/auth/context';
import { ConfirmActionModal } from '@/components/ConfirmActionModal';
import { LiveIndicator } from '@/components/LiveIndicator';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { LIVE_POLL_INTERVAL_MS } from '@/config';
import { useWarehouseShuttle } from '@/features/shuttle/api';
import { formatNumber } from '@/lib/format';

import { useUnloadPallet, useWarehouseMap } from './api';
import { LoadPalletModal } from './components/LoadPalletModal';
import { LocationDetails } from './components/LocationDetails';
import { MapLegend } from './components/MapLegend';
import { WarehouseGrid } from './components/WarehouseGrid';
import { freeStorageCodes, indexByCode, occupancyCounts, parseLocationCode } from './grid';

type LoadDialog = { opened: false } | { opened: true; location: string | null };

export function WarehousePage() {
  const { can } = useAuth();
  const canOperate = can('operate_stock');
  const isCompact = useMediaQuery('(max-width: 62em)');

  const map = useWarehouseMap();
  const unload = useUnloadPallet();

  // The API refuses transfers while the shuttle is unavailable; say so up front
  // instead of letting the operator fill in a form that will be rejected.
  const shuttle = useWarehouseShuttle({ enabled: canOperate });
  const pausedReason =
    canOperate && shuttle && !shuttle.is_available
      ? (shuttle.unavailability_reason ?? `Shuttle ${shuttle.identifier} is unavailable.`)
      : null;

  // The selected cell lives in the URL (?location=B2): shareable, survives
  // reloads, and the browser back button closes the details drawer.
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCode = parseLocationCode(searchParams.get('location'));
  const [loadDialog, setLoadDialog] = useState<LoadDialog>({ opened: false });
  const [unloadTarget, setUnloadTarget] = useState<Pallet | null>(null);

  const locations = useMemo(() => map.data ?? [], [map.data]);
  const byCode = useMemo(() => indexByCode(locations), [locations]);
  const counts = useMemo(() => occupancyCounts(locations), [locations]);
  const freeCodes = useMemo(() => freeStorageCodes(locations), [locations]);
  const selected = selectedCode ? byCode.get(selectedCode) : undefined;

  const select = useCallback(
    (code: string | null) =>
      setSearchParams(
        (params) => {
          if (code) params.set('location', code);
          else params.delete('location');
          return params;
        },
        { replace: false },
      ),
    [setSearchParams],
  );

  const confirmUnload = () => {
    if (!unloadTarget) return;
    unload.mutate(unloadTarget, {
      onSuccess: (pallet) => {
        notifications.show({
          color: 'green',
          title: 'Pallet unloaded',
          message: `${pallet.pallet_number} was returned to A1 and left warehouse stock.`,
        });
        setUnloadTarget(null);
      },
    });
  };

  const details = (
    <LocationDetails
      location={selected}
      operationsPaused={pausedReason !== null}
      onLoadHere={(code) => setLoadDialog({ opened: true, location: code })}
      onUnload={(pallet) => {
        unload.reset();
        setUnloadTarget(pallet);
      }}
    />
  );

  return (
    <>
      <PageHeader
        title="Warehouse map"
        description={<LiveIndicator updatedAt={map.dataUpdatedAt} isError={map.isError} intervalMs={LIVE_POLL_INTERVAL_MS} />}
        actions={
          canOperate && (
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={() => setLoadDialog({ opened: true, location: null })}
              disabled={!map.data || freeCodes.length === 0 || pausedReason !== null}
            >
              Load pallet
            </Button>
          )
        }
      />

      {pausedReason && (
        <Alert
          color="orange"
          icon={<IconAlertTriangle size={18} />}
          title="Stock operations paused"
          mb="md"
          data-testid="operations-paused"
        >
          {pausedReason} Loading and unloading turn back on automatically when the shuttle is
          available. <Anchor component={Link} to="/shuttle" size="sm">Shuttle status</Anchor>
        </Alert>
      )}

      {map.isError && !map.data ? (
        <QueryErrorAlert error={map.error} title="Could not load the warehouse map" onRetry={() => void map.refetch()} />
      ) : (
        <Grid gutter="lg">
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Card withBorder padding="md">
              <Stack gap="md">
                <Group gap="xs" aria-live="polite">
                  <Badge color="red" variant="light" size="lg" data-testid="occupied-count">
                    {formatNumber(counts.occupied)} occupied
                  </Badge>
                  <Badge color="green" variant="light" size="lg" data-testid="free-count">
                    {formatNumber(counts.free)} free
                  </Badge>
                  <Text size="sm" c="dimmed">
                    of {counts.capacity || 24} storage locations
                  </Text>
                </Group>
                <WarehouseGrid locations={byCode} selectedCode={selectedCode} onSelect={select} />
                <MapLegend />
              </Stack>
            </Card>
          </Grid.Col>
          {!isCompact && (
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Card withBorder padding="md">
                {details}
              </Card>
            </Grid.Col>
          )}
        </Grid>
      )}

      {isCompact && (
        <Drawer
          opened={selected !== undefined}
          onClose={() => select(null)}
          position="bottom"
          size="auto"
          title={null}
          withCloseButton
        >
          {details}
        </Drawer>
      )}

      <LoadPalletModal
        opened={loadDialog.opened}
        initialLocation={loadDialog.opened ? loadDialog.location : null}
        freeLocations={freeCodes}
        onClose={() => setLoadDialog({ opened: false })}
        onLoaded={(pallet) => {
          setLoadDialog({ opened: false });
          select(pallet.location);
        }}
      />

      <ConfirmActionModal
        opened={unloadTarget !== null}
        title="Unload pallet"
        confirmLabel="Unload to A1"
        pending={unload.isPending}
        error={unload.error}
        onConfirm={confirmUnload}
        onClose={() => setUnloadTarget(null)}
      >
        {unloadTarget && (
          <Text size="sm">
            The shuttle will return pallet <b>{unloadTarget.pallet_number}</b> (
            {unloadTarget.product_name}, qty {formatNumber(unloadTarget.quantity)}) from{' '}
            <b>{unloadTarget.location}</b> to A1. It then leaves warehouse stock and the location
            becomes free.
          </Text>
        )}
      </ConfirmActionModal>
    </>
  );
}
