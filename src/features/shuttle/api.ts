import { notifications } from '@mantine/notifications';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { api } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import type { Shuttle } from '@/api/types';
import { SLOW_POLL_INTERVAL_MS } from '@/config';

export function useShuttles({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: queryKeys.stock.shuttles(),
    queryFn: ({ signal }) => api.get<Shuttle[]>('/api/v1/shuttles/', { signal }),
    refetchInterval: SLOW_POLL_INTERVAL_MS,
    enabled,
  });
}

/** The warehouse's shuttle (there is one), or undefined while loading. */
export function useWarehouseShuttle({ enabled = true }: { enabled?: boolean } = {}): Shuttle | undefined {
  return useShuttles({ enabled }).data?.[0];
}

/**
 * For users who operate stock: a notification when the shuttle stops accepting
 * transfers and another one when it is available again, on whichever page they are.
 */
export function useShuttleAvailabilityNotifications(enabled: boolean) {
  const shuttle = useWarehouseShuttle({ enabled });
  const wasAvailable = useRef<boolean | undefined>(undefined);

  useEffect(() => {
    if (!enabled || !shuttle) return;
    const previous = wasAvailable.current;
    wasAvailable.current = shuttle.is_available;
    if (previous === undefined || previous === shuttle.is_available) return; // first load or no change

    if (shuttle.is_available) {
      notifications.show({
        color: 'teal',
        title: `Shuttle ${shuttle.identifier} is available again`,
        message: 'Loading and unloading are enabled.',
      });
    } else {
      notifications.show({
        color: 'orange',
        title: 'Stock operations paused',
        message: shuttle.unavailability_reason ?? `Shuttle ${shuttle.identifier} is unavailable.`,
      });
    }
  }, [enabled, shuttle]);
}
