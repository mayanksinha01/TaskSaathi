import { apiClient } from '@/services/api-client';
import type { BreakdownInput, BreakdownResponse, DaySchedule, WeekSchedule } from '@/types/planner';

const BASE = '/api/planner';

export interface PlannerWindow {
  startHour?: number;
  endHour?: number;
}

function windowQuery(window?: PlannerWindow): string {
  const params = new URLSearchParams();
  if (window?.startHour != null) params.set('startHour', String(window.startHour));
  if (window?.endHour != null) params.set('endHour', String(window.endHour));
  return params.toString();
}

export const plannerApi = {
  daily: (date: string, window?: PlannerWindow) => {
    const qs = new URLSearchParams({ date });
    const w = windowQuery(window);
    return apiClient.get<DaySchedule>(`${BASE}/daily?${qs}${w ? `&${w}` : ''}`);
  },
  weekly: (weekStart: string, window?: PlannerWindow) => {
    const qs = new URLSearchParams({ weekStart });
    const w = windowQuery(window);
    return apiClient.get<WeekSchedule>(`${BASE}/weekly?${qs}${w ? `&${w}` : ''}`);
  },
  regenerate: (params: { date?: string; weekStart?: string; startHour?: number; endHour?: number }) => {
    const queryParams: Record<string, string> = {};
    if (params.date) queryParams.date = params.date;
    if (params.weekStart) queryParams.weekStart = params.weekStart;
    if (params.startHour !== undefined) queryParams.startHour = String(params.startHour);
    if (params.endHour !== undefined) queryParams.endHour = String(params.endHour);
    const qs = new URLSearchParams(queryParams).toString();
    return apiClient.post<any>(`${BASE}/regenerate${qs ? `?${qs}` : ''}`);
  },
  breakdown: (input: BreakdownInput) => apiClient.post<BreakdownResponse>(`${BASE}/breakdown`, input),
};
