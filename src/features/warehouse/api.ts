import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import type { LoadPalletRequest, Location, Pallet, PalletDetail } from '@/api/types';
import { LIVE_POLL_INTERVAL_MS } from '@/config';

/** The 25-cell map. Polls while the tab is visible so other sessions' changes appear within 5 s. */
export function useWarehouseMap() {
  return useQuery({
    queryKey: queryKeys.stock.map(),
    queryFn: ({ signal }) => api.get<Location[]>('/api/v1/locations/', { signal }),
    refetchInterval: LIVE_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}

export function usePalletDetail(palletId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.stock.pallet(palletId ?? -1),
    queryFn: ({ signal }) => api.get<PalletDetail>(`/api/v1/pallets/${palletId}/`, { signal }),
    enabled: palletId !== undefined,
  });
}

/** Write the server-confirmed state of one cell into the cached map. */
function patchMapCell(cells: Location[] | undefined, code: string, pallet: Pallet | null) {
  return cells?.map((cell) =>
    cell.code === code ? { ...cell, is_occupied: pallet !== null, pallet } : cell,
  );
}

/*
 * No optimistic updates for stock operations: an operator must only ever see
 * state the server has confirmed. The cache is patched with the server's
 * response (instant feedback without waiting for the next poll), then every
 * stock-related query is invalidated (dashboard, shuttle, pallet lists...).
 */

export function useLoadPallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoadPalletRequest) => api.post<Pallet>('/api/v1/pallets/', input),
    onSuccess: (pallet) => {
      queryClient.setQueryData<Location[]>(queryKeys.stock.map(), (cells) =>
        patchMapCell(cells, pallet.location, pallet),
      );
    },
    // Also on failure: a 409 "location occupied" means our map is stale.
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.stock.all }),
  });
}

export function useUnloadPallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pallet: Pallet) => api.post<Pallet>(`/api/v1/pallets/${pallet.id}/unload/`),
    onSuccess: (pallet) => {
      queryClient.setQueryData<Location[]>(queryKeys.stock.map(), (cells) =>
        patchMapCell(cells, pallet.location, null),
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.stock.all }),
  });
}
