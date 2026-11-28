import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import type {
  Paginated,
  SetPasswordRequest,
  User,
  UserCreateRequest,
  UserUpdateRequest,
} from '@/api/types';

export interface UserFilters {
  search: string;
  page: number;
}

export const USERS_PAGE_SIZE = 20;

export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: queryKeys.users.list({ ...filters }),
    queryFn: ({ signal }) =>
      api.get<Paginated<User>>('/api/v1/users/', {
        signal,
        query: { search: filters.search, page: filters.page, page_size: USERS_PAGE_SIZE },
      }),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (input: UserCreateRequest) => api.post<User>('/api/v1/users/', input),
    onSuccess: invalidate,
  });
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, ...changes }: UserUpdateRequest & { id: number }) =>
      api.patch<User>(`/api/v1/users/${id}/`, changes),
    onSuccess: invalidate,
  });
}

export function useSetPassword() {
  return useMutation({
    mutationFn: ({ id, password }: SetPasswordRequest & { id: number }) =>
      api.post<void>(`/api/v1/users/${id}/set-password/`, { password }),
  });
}
