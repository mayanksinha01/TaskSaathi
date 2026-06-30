import { apiClient } from '@/services/api-client';

const BASE = '/api/profile';

export interface UserProfile {
  id: string;
  userId?: string | null;
  fullName: string;
  email: string;
  username: string;
  occupation: string;
  organization: string;
  bio: string;
  timezone: string;
  preferredWorkingHoursStart: string;
  preferredWorkingHoursEnd: string;
  avatarUrl: string;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string;
}

export interface UserProfileUpdate {
  fullName?: string;
  email?: string;
  username?: string;
  occupation?: string;
  organization?: string;
  bio?: string;
  timezone?: string;
  preferredWorkingHoursStart?: string;
  preferredWorkingHoursEnd?: string;
  avatarUrl?: string;
}

export interface ProductivityStats {
  tasksCompleted: number;
  activeTasks: number;
  goalsCompleted: number;
  habitsMaintained: number;
  currentStreak: number;
  longestStreak: number;
  productivityScore: number;
  deepWorkHours: number;
  weeklyCompletionRate: number;
}

export interface RecentActivity {
  id: string;
  activityType: 'task_complete' | 'ocr_import' | 'voice_note' | 'planner_generate';
  title: string;
  timestamp: string;
  details?: string | null;
}

export const profileApi = {
  get: () => apiClient.get<UserProfile>(BASE),
  update: (data: UserProfileUpdate) => apiClient.put<UserProfile>(BASE, data),
  getStats: () => apiClient.get<ProductivityStats>(`${BASE}/stats`),
  getActivity: () => apiClient.get<RecentActivity[]>(`${BASE}/activity`),
};
