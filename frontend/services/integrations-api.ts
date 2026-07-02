import { apiClient } from '@/services/api-client';

const BASE = '/api/integrations';

export interface ConnectedAccount {
  id: string;
  provider: string;
  accountEmail: string;
  scopes: string[];
  expiresAt: string;
  status: 'connected' | 'error';
  connectionHealth: 'healthy' | 'degraded';
  lastSyncedAt?: string | null;
  createdAt: string;
}

export interface SyncHistory {
  id: string;
  provider: string;
  syncType: 'calendar' | 'gmail' | 'oauth' | 'disconnect';
  status: 'success' | 'failed';
  itemsSynced: number;
  errorMessage?: string | null;
  syncedAt: string;
}

export interface ConnectedAccountsDashboardData {
  connectedAccounts: ConnectedAccount[];
  syncHistory: SyncHistory[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  category: 'calendar' | 'email' | 'recommendation' | 'alert';
  read: boolean;
  actionUrl?: string | null;
  createdAt: string;
}

export interface AutomationRule {
  id: string;
  title: string;
  triggerType: 'task_completed' | 'meeting_added' | 'deadline_changed' | 'ocr_completed';
  actionType: 'mark_habit_complete' | 'regenerate_planner' | 'reschedule_work' | 'notify_user';
  conditionConfig?: Record<string, any> | null;
  actionConfig?: Record<string, any> | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateRuleInput {
  title: string;
  triggerType: string;
  actionType: string;
  conditionConfig?: Record<string, any> | null;
  actionConfig?: Record<string, any> | null;
}

export const integrationsApi = {
  list: () => apiClient.get<ConnectedAccount[]>(BASE),
  
  getDashboard: () => apiClient.get<ConnectedAccountsDashboardData>(`${BASE}/dashboard`),
  
  connectGoogle: (code: string) => apiClient.post<ConnectedAccount>(`${BASE}/google/connect`, { code }),
  
  disconnectGoogle: () => apiClient.post<{ status: string }>(`${BASE}/google/disconnect`),
  
  syncCalendar: (syncDirection: 'import' | 'export' | 'both' = 'both') =>
    apiClient.post<{ status: string; importedMeetings: number; exportedPlannerEvents: number; syncedAt: string }>(
      `${BASE}/calendar/sync`,
      { syncDirection }
    ),
  
  syncGmail: () =>
    apiClient.post<{ tasksCreated: { id: string; title: string; category: string }[]; itemsScanned: number }>(
      `${BASE}/gmail/sync`
    ),

  uploadDriveAttachment: (taskId: string, file: File) => {
    const formData = new FormData();
    formData.append('taskId', taskId);
    formData.append('file', file);
    // Since request uses Content-Type headers, fetch needs to let FormData set boundary automatically.
    // Base apiClient handles request headers, but we bypass for multipart/form-data.
    return fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${BASE}/drive/upload`, {
      method: 'POST',
      body: formData,
    }).then((res) => {
      if (!res.ok) throw new Error(`Upload failed with status ${res.status}`);
      return res.json();
    });
  },

  listNotifications: (unreadOnly = false) =>
    apiClient.get<Notification[]>(`${BASE}/notifications?unreadOnly=${unreadOnly}`),
  
  markNotificationsRead: (ids: string[]) =>
    apiClient.patch<{ status: string; updatedCount: number }>(`${BASE}/notifications/read`, { ids }),
  
  listAutomationRules: () => apiClient.get<AutomationRule[]>(`${BASE}/automation/rules`),
  
  createAutomationRule: (data: CreateRuleInput) =>
    apiClient.post<AutomationRule>(`${BASE}/automation/rules`, data),
  
  deleteAutomationRule: (ruleId: string) =>
    apiClient.delete<{ status: string }>(`${BASE}/automation/rules/${ruleId}`),

  executeWorkflow: (action: 'create_subtasks' | 'reschedule_planner' | 'suggest_focus_session' | 'move_overdue_work', targetId?: string) => {
    const targetQuery = targetId ? `&targetId=${targetId}` : '';
    return apiClient.post<{ status: string; result: Record<string, any>; errorMessage?: string }>(
      `${BASE}/workflow/execute?action=${action}${targetQuery}`
    );
  },
};
