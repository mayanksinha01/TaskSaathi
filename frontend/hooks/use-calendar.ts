'use client';

import { useQuery } from '@tanstack/react-query';

import { calendarApi } from '@/services/calendar-api';

export const calendarKeys = {
  all: ['calendar'] as const,
  events: (startDate?: string, endDate?: string) => ['calendar', 'events', { startDate, endDate }] as const,
};

export function useCalendarEvents(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: calendarKeys.events(startDate, endDate),
    queryFn: () => calendarApi.listEvents(startDate, endDate),
  });
}
