import { apiClient } from '@/services/api-client';
import type { CalendarEvent } from '@/types/domain';

const BASE = '/api/calendar';

export const calendarApi = {
  listEvents: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    const qs = params.toString();
    return apiClient.get<CalendarEvent[]>(`${BASE}/events${qs ? `?${qs}` : ''}`);
  },
};
