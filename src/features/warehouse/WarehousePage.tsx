import { Alert, Anchor, Button, Drawer, Grid, Group, Stack, Text } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { IconAlertTriangle, IconPlus } from '@tabler/icons-react';
import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import type { Pallet } from '@/api/types';
import { useAuth } from '@/auth/context';
import { ConfirmActionModal, ConfirmActionPanel } from '@/components/ConfirmActionModal';
import { LiveIndicator } from '@/components/LiveIndicator';
import { PageHeader } from '@/components/PageHeader';
import { Panel } from '@/components/Panel';
import { QueryErrorAlert } from '@/components/QueryErrorAlert';
import { LIVE_POLL_INTERVAL_MS } from '@/config';
import { useWarehouseShuttle } from '@/features/shuttle/api';
import { formatNumber } from '@/lib/format';

import { useUnloadPallet, useWarehouseMap } from './api';
import { LoadPalletModal } from './components/LoadPalletModal';
import { LocationDetails } from './components/LocationDetails';
import { MapLegend, StateSwatch } from './components/MapLegend';
import { WarehouseGrid } from './components/WarehouseGrid';
import { freeStorageCodes, indexByCode, locationTitle, occupancyCounts, parseLocationCode } from './grid';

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
  // Set when the user backs out of the in-drawer unload confirmation, so focus
  // returns to the button that opened it instead of falling to <body>.
  const [refocusUnload, setRefocusUnload] = useState(false);

  const locations = useMemo(() => map.data ?? [], [map.data]);
  const byCode = useMemo(() => indexByCode(locations), [locations]);
  const counts = useMemo(() => occupancyCounts(locations), [locations]);
  const freeCodes = useMemo(() => freeStorageCodes(locations), [locations]);
  const selected = selectedCode ? byCode.get(selectedCode) : undefined;

  const select = useCallback(
    (code: string | null) => {
      // A pending confirmation belongs to the location it was opened from.
      setUnloadTarget(null);
      setRefocusUnload(false);
      setSearchParams(
        (params) => {
          if (code) params.set('location', code);
          else params.delete('location');
          return params;
        },
        { replace: false },
      );
    },
    [setSearchParams, setUnloadTarget, setRefocusUnload],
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

  const cancelUnload = () => {
    if (unload.isPending) return; // the request is in flight; its result must stay visible
    setUnloadTarget(null);
  };

  const details = (
    <LocationDetails
      location={selected}
      operationsPaused={pausedReason !== null}
      onLoadHere={(code) => setLoadDialog({ opened: true, location: code })}
      onUnload={(pallet) => {
        unload.reset();
        setRefocusUnload(false);
        setUnloadTarget(pallet);
      }}
      autoFocusUnload={refocusUnload}
    />
  );

  const unloadSummary = unloadTarget && (
    <Text size="sm">
      The shuttle will return pallet <b>{unloadTarget.pallet_number}</b> (
      {unloadTarget.product_name}, qty {formatNumber(unloadTarget.quantity)}) from{' '}
      <b>{unloadTarget.location}</b> to A1. It then leaves warehouse stock and the location
      becomes free.
    </Text>
  );

  // Phones and tablets: details live in a bottom drawer. A modal opened from
  // inside it would stack *under* the drawer (same z-index, drawer on top) and
  // take focus invisibly, so the unload confirmation is a second step inside
  // the drawer itself, and the drawer steps aside while the load dialog is open.
  const confirmingInDrawer = unloadTarget !== null && selected?.pallet?.id === unloadTarget.id;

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
        <Grid gutter="md">
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Panel
              title="Floor plan"
              actions={
                <Group gap="md" aria-live="polite" data-numeric>
                  <Group gap={6} wrap="nowrap">
                    <StateSwatch state="occupied" />
                    <Text size="sm" data-testid="occupied-count">
                      <b>{formatNumber(counts.occupied)}</b> occupied
                    </Text>
                  </Group>
                  <Group gap={6} wrap="nowrap">
                    <StateSwatch state="free" />
                    <Text size="sm" data-testid="free-count">
                      <b>{formatNumber(counts.free)}</b> free
                    </Text>
                  </Group>
                  <Text size="sm" c="dimmed">
                    of {counts.capacity || 24} bays
                  </Text>
                </Group>
              }
            >
              <Stack gap="md">
                <WarehouseGrid locations={byCode} selectedCode={selectedCode} onSelect={select} />
                <MapLegend />
              </Stack>
            </Panel>
          </Grid.Col>
          {!isCompact && (
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Panel title={locationTitle(selected)}>{details}</Panel>
            </Grid.Col>
          )}
        </Grid>
      )}

      {isCompact && (
        <Drawer
          opened={selected !== undefined && !loadDialog.opened}
          onClose={() => {
            if (!confirmingInDrawer) return select(null);
            // Escape, the close button or a tap outside backs out of the confirmation step.
            if (unload.isPending) return;
            setUnloadTarget(null);
            setRefocusUnload(true);
          }}
          position="bottom"
          title={confirmingInDrawer ? 'Unload pallet' : locationTitle(selected)}
          withCloseButton
          // Fit the content (capped) instead of covering the whole screen, so
          // the map, and usually the selected bay, stays in view above it.
          styles={{ content: { height: 'auto', maxHeight: '80dvh' } }}
        >
          {confirmingInDrawer ? (
            <ConfirmActionPanel
              confirmLabel="Unload to A1"
              pending={unload.isPending}
              error={unload.error}
              onConfirm={confirmUnload}
              onCancel={() => {
                cancelUnload();
                setRefocusUnload(true);
              }}
            >
              {unloadSummary}
            </ConfirmActionPanel>
          ) : (
            details
          )}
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
        opened={!isCompact && unloadTarget !== null}
        title="Unload pallet"
        confirmLabel="Unload to A1"
        pending={unload.isPending}
        error={unload.error}
        onConfirm={confirmUnload}
        onClose={cancelUnload}
      >
        {unloadSummary}
      </ConfirmActionModal>
    </>
  );
}
