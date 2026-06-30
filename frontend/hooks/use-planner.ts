'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { plannerApi, type PlannerWindow } from '@/services/planner-api';
import type { BreakdownInput } from '@/types/planner';

export const plannerKeys = {
  daily: (date: string, window?: PlannerWindow) => ['planner', 'daily', date, window ?? {}] as const,
  weekly: (weekStart: string, window?: PlannerWindow) =>
    ['planner', 'weekly', weekStart, window ?? {}] as const,
};

export function useDailySchedule(date: string, enabled: boolean, window?: PlannerWindow) {
  return useQuery({
    queryKey: plannerKeys.daily(date, window),
    queryFn: () => plannerApi.daily(date, window),
    enabled: enabled && Boolean(date),
  });
}

export function useWeeklySchedule(weekStart: string, enabled: boolean, window?: PlannerWindow) {
  return useQuery({
    queryKey: plannerKeys.weekly(weekStart, window),
    queryFn: () => plannerApi.weekly(weekStart, window),
    enabled: enabled && Boolean(weekStart),
  });
}

export function useRegenerateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { date?: string; weekStart?: string; startHour?: number; endHour?: number }) =>
      plannerApi.regenerate(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planner'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
    },
  });
}

export function useBreakdownTask() {
  return useMutation({
    mutationFn: (input: BreakdownInput) => plannerApi.breakdown(input),
  });
}
