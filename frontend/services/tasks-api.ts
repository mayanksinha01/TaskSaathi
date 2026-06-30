import { apiClient } from '@/services/api-client';
import type {
  EnergyLevel,
  Priority,
  Task,
  TaskListResponse,
  TaskStats,
  TaskStatus,
} from '@/types/domain';

const BASE = '/api/tasks';

export interface TaskFilters {
  search?: string;
  status?: TaskStatus;
  priority?: Priority;
  category?: string;
  tag?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: Priority;
  category?: string;
  tags?: string[];
  dueDate?: string | null;
  estimatedDuration?: number;
  progress?: number;
  energyRequirement?: EnergyLevel;
  focusLevel?: EnergyLevel;
}

export interface TaskCreateInput extends TaskInput {
  subtasks?: { title: string; isCompleted?: boolean; position?: number }[];
}

function toQuery(filters: TaskFilters = {}): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.category) params.set('category', filters.category);
  if (filters.tag) params.set('tag', filters.tag);
  if (filters.sortBy) params.set('sort_by', filters.sortBy);
  if (filters.order) params.set('order', filters.order);
  params.set('page', String(filters.page ?? 1));
  params.set('page_size', String(filters.pageSize ?? 50));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const tasksApi = {
  list: (filters?: TaskFilters) => apiClient.get<TaskListResponse>(`${BASE}${toQuery(filters)}`),
  stats: () => apiClient.get<TaskStats>(`${BASE}/stats`),
  get: (id: string) => apiClient.get<Task>(`${BASE}/${id}`),
  create: (data: TaskCreateInput) => apiClient.post<Task>(BASE, data),
  update: (id: string, data: Partial<TaskInput>) => apiClient.patch<Task>(`${BASE}/${id}`, data),
  remove: (id: string) => apiClient.delete<void>(`${BASE}/${id}`),

  addSubtask: (taskId: string, title: string) =>
    apiClient.post<Task>(`${BASE}/${taskId}/subtasks`, { title }),
  updateSubtask: (subtaskId: string, data: { title?: string; isCompleted?: boolean }) =>
    apiClient.patch<Task>(`${BASE}/subtasks/${subtaskId}`, data),
  deleteSubtask: (subtaskId: string) => apiClient.delete<Task>(`${BASE}/subtasks/${subtaskId}`),
};
