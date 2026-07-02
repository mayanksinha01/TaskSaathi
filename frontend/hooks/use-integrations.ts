'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { integrationsApi, type CreateRuleInput } from '@/services/integrations-api';

export const integrationKeys = {
  all: ['integrations'] as const,
  dashboard: ['integrations', 'dashboard'] as const,
  notifications: (unreadOnly: boolean) => ['integrations', 'notifications', unreadOnly] as const,
  rules: ['integrations', 'rules'] as const,
};

// ---- Queries ----
export function useIntegrationsDashboard() {
  return useQuery({
    queryKey: integrationKeys.dashboard,
    queryFn: integrationsApi.getDashboard,
  });
}

export function useNotifications(unreadOnly = false) {
  return useQuery({
    queryKey: integrationKeys.notifications(unreadOnly),
    queryFn: () => integrationsApi.listNotifications(unreadOnly),
    // Poll notifications every 30 seconds for real-time alerts
    refetchInterval: 30000,
  });
}

export function useAutomationRules() {
  return useQuery({
    queryKey: integrationKeys.rules,
    queryFn: integrationsApi.listAutomationRules,
  });
}

// ---- Mutations ----
export function useConnectGoogle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => integrationsApi.connectGoogle(code),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: integrationKeys.dashboard });
      qc.invalidateQueries({ queryKey: ['integrations'] });
    },
  });
}

export function useDisconnectGoogle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => integrationsApi.disconnectGoogle(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: integrationKeys.dashboard });
      qc.invalidateQueries({ queryKey: ['integrations'] });
    },
  });
}

export function useSyncCalendar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (direction?: 'import' | 'export' | 'both') => integrationsApi.syncCalendar(direction),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: integrationKeys.dashboard });
      qc.invalidateQueries({ queryKey: ['integrations', 'notifications'] });
      // Invalidate calendar/planner caches
      qc.invalidateQueries({ queryKey: ['calendar'] });
      qc.invalidateQueries({ queryKey: ['planner'] });
    },
  });
}

export function useSyncGmail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => integrationsApi.syncGmail(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: integrationKeys.dashboard });
      qc.invalidateQueries({ queryKey: ['integrations', 'notifications'] });
      // Invalidate tasks/planner caches
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['planner'] });
    },
  });
}

export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => integrationsApi.markNotificationsRead(ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['integrations', 'notifications'] });
    },
  });
}

export function useCreateAutomationRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRuleInput) => integrationsApi.createAutomationRule(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: integrationKeys.rules });
    },
  });
}

export function useDeleteAutomationRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ruleId: string) => integrationsApi.deleteAutomationRule(ruleId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: integrationKeys.rules });
    },
  });
}

export function useExecuteWorkflow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      targetId,
    }: {
      action: 'create_subtasks' | 'reschedule_planner' | 'suggest_focus_session' | 'move_overdue_work';
      targetId?: string;
    }) => integrationsApi.executeWorkflow(action, targetId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['planner'] });
      qc.invalidateQueries({ queryKey: ['calendar'] });
      qc.invalidateQueries({ queryKey: ['integrations', 'notifications'] });
    },
  });
}
