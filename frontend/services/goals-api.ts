import { apiClient } from '@/services/api-client';

const BASE = '/api/goals';

export interface GoalMilestone {
  id: string;
  goalId: string;
  title: string;
  targetValue: number;
  isCompleted: boolean;
  position: number;
  completedAt?: string | null;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string | null;
  category: string;
  icon: string;
  color: string;
  tags: string[];
  priority: string;
  targetValue: number;
  currentValue: number;
  progress: number;
  status: string;
  targetDate?: string | null;
  milestones: GoalMilestone[];
  createdAt: string;
  updatedAt: string;
}

export interface GoalCreate {
  title: string;
  description?: string;
  category?: string;
  icon?: string;
  color?: string;
  tags?: string[];
  priority?: string;
  targetValue?: number;
  targetDate?: string;
  milestones?: { title: string; targetValue?: number; position?: number }[];
}

export interface GoalUpdate {
  title?: string;
  description?: string;
  category?: string;
  icon?: string;
  color?: string;
  tags?: string[];
  priority?: string;
  targetValue?: number;
  currentValue?: number;
  targetDate?: string;
  status?: string;
}

export const goalsApi = {
  list: (status?: string) =>
    apiClient.get<Goal[]>(status ? `${BASE}?status=${status}` : BASE),
  get: (id: string) => apiClient.get<Goal>(`${BASE}/${id}`),
  create: (data: GoalCreate) => apiClient.post<Goal>(BASE, data),
  update: (id: string, data: GoalUpdate) => apiClient.patch<Goal>(`${BASE}/${id}`, data),
  delete: (id: string) => apiClient.delete<void>(`${BASE}/${id}`),
  addMilestone: (goalId: string, data: { title: string; targetValue?: number }) =>
    apiClient.post<Goal>(`${BASE}/${goalId}/milestones`, data),
  completeMilestone: (goalId: string, milestoneId: string) =>
    apiClient.post<Goal>(`${BASE}/${goalId}/milestones/${milestoneId}/complete`),
};
