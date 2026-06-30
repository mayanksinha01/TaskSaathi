'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analyticsApi } from '@/services/analytics-api';

export const analyticsKeys = {
  all: ['analytics'] as const,
  summary: () => ['analytics', 'summary'] as const,
  productivity: () => ['analytics', 'productivity'] as const,
  insights: (type?: string) => ['analytics', 'insights', type] as const,
  report: (period?: string) => ['analytics', 'report', period] as const,
};

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: analyticsKeys.summary(),
    queryFn: () => analyticsApi.summary(),
  });
}

export function useProductivityTrend() {
  return useQuery({
    queryKey: analyticsKeys.productivity(),
    queryFn: () => analyticsApi.productivity(),
  });
}

export function useInsights(type?: 'daily' | 'weekly' | 'monthly') {
  return useQuery({
    queryKey: analyticsKeys.insights(type),
    queryFn: () => analyticsApi.insights(type),
  });
}

export function useReport(period?: 'weekly' | 'monthly') {
  return useQuery({
    queryKey: analyticsKeys.report(period),
    queryFn: () => analyticsApi.report(period),
  });
}

export function useRecalculateAnalytics() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => analyticsApi.recalculate(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['analytics'] });
      qc.invalidateQueries({ queryKey: ['priorities'] });
    },
  });
}
