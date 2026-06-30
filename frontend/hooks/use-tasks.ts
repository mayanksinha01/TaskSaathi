'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';

import { tasksApi, type TaskFilters, type TaskInput, type TaskCreateInput } from '@/services/tasks-api';
import type { Task, TaskListResponse } from '@/types/domain';

export const taskKeys = {
  all: ['tasks'] as const,
  list: (filters: TaskFilters) => ['tasks', 'list', filters] as const,
  detail: (id: string) => ['tasks', 'detail', id] as const,
  stats: ['tasks', 'stats'] as const,
};

// ---- Queries ----
export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => tasksApi.list(filters),
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: () => tasksApi.get(id),
    enabled: Boolean(id),
  });
}

export function useTaskStats() {
  return useQuery({ queryKey: taskKeys.stats, queryFn: tasksApi.stats });
}

// ---- Helpers ----
function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: taskKeys.all });
}

/** Apply an updater to every cached task-list query. */
function patchLists(
  qc: ReturnType<typeof useQueryClient>,
  updater: (items: Task[]) => Task[],
): [QueryKey, TaskListResponse | undefined][] {
  const snapshots = qc.getQueriesData<TaskListResponse>({ queryKey: ['tasks', 'list'] });
  for (const [key, data] of snapshots) {
    if (data) qc.setQueryData<TaskListResponse>(key, { ...data, items: updater(data.items) });
  }
  return snapshots;
}

// ---- Mutations ----
export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TaskCreateInput) => tasksApi.create(data),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TaskInput> }) =>
      tasksApi.update(id, data),
    // Optimistically merge changes into list + detail caches.
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: taskKeys.all });
      const listSnapshots = patchLists(qc, (items) =>
        items.map((t) => (t.id === id ? { ...t, ...data } : t)),
      );
      const prevDetail = qc.getQueryData<Task>(taskKeys.detail(id));
      if (prevDetail) qc.setQueryData<Task>(taskKeys.detail(id), { ...prevDetail, ...data });
      return { listSnapshots, prevDetail, id };
    },
    onError: (_err, _vars, ctx) => {
      ctx?.listSnapshots.forEach(([key, data]) => qc.setQueryData(key, data));
      if (ctx?.prevDetail) qc.setQueryData(taskKeys.detail(ctx.id), ctx.prevDetail);
    },
    onSettled: () => invalidateAll(qc),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: taskKeys.all });
      const listSnapshots = patchLists(qc, (items) => items.filter((t) => t.id !== id));
      return { listSnapshots };
    },
    onError: (_err, _id, ctx) => {
      ctx?.listSnapshots.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    onSettled: () => invalidateAll(qc),
  });
}

/** Update a subtask; the API returns the full parent task. */
export function useUpdateSubtask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      subtaskId,
      data,
    }: {
      subtaskId: string;
      taskId: string;
      data: { title?: string; isCompleted?: boolean };
    }) => tasksApi.updateSubtask(subtaskId, data),
    onSuccess: (task) => {
      qc.setQueryData(taskKeys.detail(task.id), task);
      patchLists(qc, (items) => items.map((t) => (t.id === task.id ? task : t)));
      qc.invalidateQueries({ queryKey: taskKeys.stats });
    },
  });
}

export function useAddSubtask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, title }: { taskId: string; title: string }) =>
      tasksApi.addSubtask(taskId, title),
    onSuccess: (task) => {
      qc.setQueryData(taskKeys.detail(task.id), task);
      patchLists(qc, (items) => items.map((t) => (t.id === task.id ? task : t)));
    },
  });
}

export function useDeleteSubtask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ subtaskId }: { subtaskId: string; taskId: string }) =>
      tasksApi.deleteSubtask(subtaskId),
    onSuccess: (task) => {
      qc.setQueryData(taskKeys.detail(task.id), task);
      patchLists(qc, (items) => items.map((t) => (t.id === task.id ? task : t)));
    },
  });
}
