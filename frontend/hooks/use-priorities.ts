'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { prioritiesApi } from '@/services/priorities-api';

export const priorityKeys = {
  all: ['priorities'] as const,
  list: () => ['priorities', 'list'] as const,
  risk: () => ['priorities', 'risk'] as const,
  momentum: () => ['priorities', 'momentum'] as const,
  recommendations: () => ['priorities', 'recommendations'] as const,
};

export function usePriorities() {
  return useQuery({
    queryKey: priorityKeys.list(),
    queryFn: () => prioritiesApi.list(),
  });
}

export function useRiskReport() {
  return useQuery({
    queryKey: priorityKeys.risk(),
    queryFn: () => prioritiesApi.risk(),
  });
}

export function useMomentumReport() {
  return useQuery({
    queryKey: priorityKeys.momentum(),
    queryFn: () => prioritiesApi.momentum(),
  });
}

export function useRecommendationsReport() {
  return useQuery({
    queryKey: priorityKeys.recommendations(),
    queryFn: () => prioritiesApi.recommendations(),
  });
}

export function useRecalculatePriorities() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => prioritiesApi.recalculate(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['priorities'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['planner'] });
    },
  });
}
