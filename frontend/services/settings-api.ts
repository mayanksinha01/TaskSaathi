import { apiClient } from '@/services/api-client';

const BASE = '/api/settings';

export interface UserSettings {
  id: string;
  userId?: string | null;

  // General
  theme: string;
  accentColor: string;
  language: string;
  timezone: string;
  weekStartsOn: string;

  // Planner
  defaultWorkHoursStart: string;
  defaultWorkHoursEnd: string;
  breakDuration: number;
  focusSessionLength: number;
  preferredSchedulingStrategy: string;
  calendarDefaults: string;

  // AI
  aiResponseStyle: string;
  aiRecommendationFrequency: string;
  smartNotifications: boolean;
  autoSchedule: boolean;
  rescueModeEnabled: boolean;

  // Notifications
  browserNotifications: boolean;
  emailNotifications: boolean;
  deadlineReminders: boolean;
  habitReminders: boolean;
  plannerReminders: boolean;
  dailySummary: boolean;
  weeklyReportEnabled: boolean;

  // OCR & Voice
  defaultOcrLanguage: string;
  voiceTranscriptionLanguage: string;
  autoTaskExtraction: boolean;
  autoImportAfterExtraction: boolean;

  // Analytics
  privacyMode: boolean;
  anonymousAnalytics: boolean;

  createdAt: string;
  updatedAt: string;
}

export interface UserSettingsUpdate {
  theme?: string;
  accentColor?: string;
  language?: string;
  timezone?: string;
  weekStartsOn?: string;

  defaultWorkHoursStart?: string;
  defaultWorkHoursEnd?: string;
  breakDuration?: number;
  focusSessionLength?: number;
  preferredSchedulingStrategy?: string;
  calendarDefaults?: string;

  aiResponseStyle?: string;
  aiRecommendationFrequency?: string;
  smartNotifications?: boolean;
  autoSchedule?: boolean;
  rescueModeEnabled?: boolean;

  browserNotifications?: boolean;
  emailNotifications?: boolean;
  deadlineReminders?: boolean;
  habitReminders?: boolean;
  plannerReminders?: boolean;
  dailySummary?: boolean;
  weeklyReportEnabled?: boolean;

  defaultOcrLanguage?: string;
  voiceTranscriptionLanguage?: string;
  autoTaskExtraction?: boolean;
  autoImportAfterExtraction?: boolean;

  privacyMode?: boolean;
  anonymousAnalytics?: boolean;
}

export const settingsApi = {
  get: () => apiClient.get<UserSettings>(BASE),
  update: (data: UserSettingsUpdate) => apiClient.put<UserSettings>(BASE, data),
  reset: () => apiClient.post<UserSettings>(`${BASE}/reset`),
  exportJson: () => apiClient.post<any>(`${BASE}/export?format=json`),
  importJson: (data: any) => apiClient.post<any>(`${BASE}/import`, data),
  clearCompleted: () => apiClient.post<any>(`${BASE}/clear-completed`),
  clearAll: () => apiClient.post<any>(`${BASE}/clear-all`),
};
