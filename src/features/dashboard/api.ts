import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import type { DailyOccupancy, Movement, Paginated, Pallet, WarehouseSummary } from '@/api/types';
import { LIVE_POLL_INTERVAL_MS, SLOW_POLL_INTERVAL_MS } from '@/config';

export const HISTORY_DAYS = 7;

export function useWarehouseSummary() {
  return useQuery({
    queryKey: queryKeys.stock.summary(),
    queryFn: ({ signal }) => api.get<WarehouseSummary>('/api/v1/dashboard/summary/', { signal }),
    refetchInterval: LIVE_POLL_INTERVAL_MS,
  });
}

export function useOccupancyHistory(days = HISTORY_DAYS) {
  return useQuery({
    queryKey: queryKeys.stock.history(days),
    queryFn: ({ signal }) =>
      api.get<DailyOccupancy[]>('/api/v1/dashboard/occupancy-history/', { signal, query: { days } }),
    refetchInterval: SLOW_POLL_INTERVAL_MS,
  });
}

export type InventoryStatus = 'stored' | 'unloaded' | 'all';

export interface InventoryFilters {
  status: InventoryStatus;
  search: string;
  page: number;
}

export const INVENTORY_PAGE_SIZE = 10;

export function useInventory(filters: InventoryFilters) {
  return useQuery({
    queryKey: queryKeys.stock.pallets({ ...filters }),
    queryFn: ({ signal }) =>
      api.get<Paginated<Pallet>>('/api/v1/pallets/', {
        signal,
        query: {
          status: filters.status === 'all' ? undefined : filters.status,
          search: filters.search,
          page: filters.page,
          page_size: INVENTORY_PAGE_SIZE,
        },
      }),
    // Keep showing the current page while the next one loads: no layout jump.
    placeholderData: keepPreviousData,
    refetchInterval: SLOW_POLL_INTERVAL_MS,
  });
}

export function useRecentMovements(limit = 8) {
  return useQuery({
    queryKey: queryKeys.stock.movements({ limit }),
    queryFn: ({ signal }) =>
      api.get<Paginated<Movement>>('/api/v1/movements/', { signal, query: { page_size: limit } }),
    refetchInterval: LIVE_POLL_INTERVAL_MS,
  });
}
