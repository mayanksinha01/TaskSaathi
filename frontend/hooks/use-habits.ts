'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { habitsApi, HabitCreate, HabitUpdate } from '@/services/habits-api';

export const habitKeys = {
  all: ['habits'] as const,
  list: (isActive?: boolean) => ['habits', 'list', isActive] as const,
  today: () => ['habits', 'today'] as const,
  detail: (id: string) => ['habits', 'detail', id] as const,
};

export function useHabits(isActive?: boolean) {
  return useQuery({
    queryKey: habitKeys.list(isActive),
    queryFn: () => habitsApi.list(isActive),
  });
}

export function useTodayHabits() {
  return useQuery({
    queryKey: habitKeys.today(),
    queryFn: () => habitsApi.today(),
  });
}

export function useHabit(id: string) {
  return useQuery({
    queryKey: habitKeys.detail(id),
    queryFn: () => habitsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: HabitCreate) => habitsApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  });
}

export function useUpdateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: HabitUpdate }) =>
      habitsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => habitsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  });
}

export function useLogHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, mood, notes }: { id: string; mood?: number; notes?: string }) =>
      habitsApi.log(id, { mood, notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] });
      qc.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
}
