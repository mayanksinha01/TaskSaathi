import { apiClient } from '@/services/api-client';

const BASE = '/api/habits';

export interface HabitLog {
  id: string;
  habitId: string;
  completedAt: string;
  mood?: number | null;
  notes?: string | null;
}

export interface Habit {
  id: string;
  title: string;
  description?: string | null;
  icon: string;
  color: string;
  frequency: string;
  targetDays: number[];
  reminderTime?: string | null;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  totalCompletions: number;
  missedDays: number;
  isActive: boolean;
  logs: HabitLog[];
  createdAt: string;
  updatedAt: string;
}

export interface HabitTodayStatus {
  id: string;
  title: string;
  icon: string;
  color: string;
  isDue: boolean;
  completedToday: boolean;
  currentStreak: number;
}

export interface HabitCreate {
  title: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: string;
  targetDays?: number[];
  reminderTime?: string;
}

export interface HabitUpdate {
  title?: string;
  description?: string;
  icon?: string;
  color?: string;
  frequency?: string;
  targetDays?: number[];
  reminderTime?: string;
  isActive?: boolean;
}

export const habitsApi = {
  list: (isActive?: boolean) =>
    apiClient.get<Habit[]>(
      isActive !== undefined ? `${BASE}?is_active=${isActive}` : BASE,
    ),
  today: () => apiClient.get<HabitTodayStatus[]>(`${BASE}/today`),
  get: (id: string) => apiClient.get<Habit>(`${BASE}/${id}`),
  create: (data: HabitCreate) => apiClient.post<Habit>(BASE, data),
  update: (id: string, data: HabitUpdate) => apiClient.patch<Habit>(`${BASE}/${id}`, data),
  delete: (id: string) => apiClient.delete<void>(`${BASE}/${id}`),
  log: (id: string, data?: { mood?: number; notes?: string }) =>
    apiClient.post<Habit>(`${BASE}/${id}/log`, data ?? {}),
};
