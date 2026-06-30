import { apiClient } from '@/services/api-client';

const BASE = '/api/analytics';

export interface ProductivitySummary {
  productivityScore: number;
  focusScore: number;
  deepWorkHours: number;
  taskCompletionRate: number;
  habitConsistency: number;
  goalProgress: number;
  momentumScore: number;
  tasksCompleted: number;
  tasksMissed: number;
  habitsCompleted: number;
  habitsMissed: number;
  activeGoals: number;
  achievedGoals: number;
  currentStreak: number;
}

export interface DailyProductivity {
  date: string;
  productivityScore: number;
  tasksCompleted: number;
  habitsCompleted: number;
  focusHours: number;
  momentum: number;
}

export interface ProductivityTrend {
  trend: DailyProductivity[];
  deadlineAvoidanceScore: number;
  timeEstimationAccuracy: number;
  focusScore: number;
  deepWorkHours: number;
}

export interface Insight {
  title: string;
  message: string;
  category: string;
  icon: string;
}

export interface ReportData {
  period: string;
  productivityScore: number;
  tasksCompleted: number;
  tasksMissed: number;
  habitsCompleted: number;
  habitsMissed: number;
  goalProgress: number;
  momentumScore: number;
  deepWorkHours: number;
  achievements: string[];
  improvements: string[];
  upcomingPriorities: string[];
  weeklyTrend: DailyProductivity[];
}

export const analyticsApi = {
  summary: () => apiClient.get<ProductivitySummary>(BASE),
  productivity: () => apiClient.get<ProductivityTrend>(`${BASE}/productivity`),
  insights: (type?: 'daily' | 'weekly' | 'monthly') =>
    apiClient.get<Insight[]>(`${BASE}/insights${type ? `?type=${type}` : ''}`),
  report: (period?: 'weekly' | 'monthly') =>
    apiClient.get<ReportData>(`${BASE}/reports${period ? `?period=${period}` : ''}`),
  recalculate: () =>
    apiClient.post<{ status: string; message: string }>(`${BASE}/recalculate`),
};
