/**
 * Query-key factory: the single place that defines cache keys.
 *
 * Keys are hierarchical, so invalidating a prefix refreshes every query under
 * it, e.g. `invalidateQueries({ queryKey: queryKeys.stock.all })` after a
 * load/unload refreshes the map, pallet lists, dashboard and shuttle at once.
 */
export const queryKeys = {
  me: ['auth', 'me'] as const,
  stock: {
    all: ['stock'] as const,
    map: () => [...queryKeys.stock.all, 'map'] as const,
    pallet: (id: number) => [...queryKeys.stock.all, 'pallet', id] as const,
    pallets: (filters: Record<string, unknown>) => [...queryKeys.stock.all, 'pallets', filters] as const,
    movements: (filters: Record<string, unknown>) =>
      [...queryKeys.stock.all, 'movements', filters] as const,
    summary: () => [...queryKeys.stock.all, 'summary'] as const,
    history: (days: number) => [...queryKeys.stock.all, 'history', days] as const,
    shuttles: () => [...queryKeys.stock.all, 'shuttles'] as const,
  },
  users: {
    all: ['users'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.users.all, 'list', filters] as const,
  },
};
