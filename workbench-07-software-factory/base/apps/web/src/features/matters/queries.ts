import type { CreateMatterInput } from '@base/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMatter, fetchMatters, postMatter } from './api';

export const matterKeys = {
  all: ['matters'] as const,
  list: (page: number, pageSize: number) => [...matterKeys.all, 'list', page, pageSize] as const,
  detail: (id: string) => [...matterKeys.all, 'detail', id] as const,
};

export const useMatters = (page: number, pageSize = 10) =>
  useQuery({
    queryKey: matterKeys.list(page, pageSize),
    queryFn: () => fetchMatters({ page, pageSize }),
  });

export const useMatter = (id: string) =>
  useQuery({ queryKey: matterKeys.detail(id), queryFn: () => fetchMatter(id) });

export function useCreateMatter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMatterInput) => postMatter(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: matterKeys.all }),
  });
}
