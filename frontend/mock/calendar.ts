import type { CalendarEvent } from '@/types/domain';

/**
 * Mock weekly calendar events. Dates are relative to the demo "today"
 * (2026-06-29, a Monday) so the weekly preview always has content.
 */
export const weekStart = '2026-06-29'; // Monday

export const weekDays: { label: string; date: string }[] = [
  { label: 'Mon', date: '2026-06-29' },
  { label: 'Tue', date: '2026-06-30' },
  { label: 'Wed', date: '2026-07-01' },
  { label: 'Thu', date: '2026-07-02' },
  { label: 'Fri', date: '2026-07-03' },
  { label: 'Sat', date: '2026-07-04' },
  { label: 'Sun', date: '2026-07-05' },
];

export const calendarEvents: CalendarEvent[] = [
  { id: 'evt_01', title: 'DBMS Assignment Due', kind: 'deadline', date: '2026-06-29', start: '23:59' },
  { id: 'evt_02', title: 'Study: System Design', kind: 'study', date: '2026-06-29', start: '15:00', end: '17:00' },
  { id: 'evt_03', title: 'Standup', kind: 'meeting', date: '2026-06-29', start: '09:30', end: '10:00' },
  { id: 'evt_04', title: 'Mock Interview', kind: 'meeting', date: '2026-06-30', start: '11:00', end: '12:00' },
  { id: 'evt_05', title: 'Interview Prep Block', kind: 'task', date: '2026-06-30', start: '20:00', end: '22:00' },
  { id: 'evt_06', title: 'Hackathon Demo Slides Due', kind: 'deadline', date: '2026-07-01', start: '18:00' },
  { id: 'evt_07', title: 'Team Sync', kind: 'meeting', date: '2026-07-01', start: '14:00', end: '14:30' },
  { id: 'evt_08', title: 'Study: Algorithms', kind: 'study', date: '2026-07-02', start: '16:00', end: '18:00' },
  { id: 'evt_09', title: 'Capstone Review', kind: 'meeting', date: '2026-07-03', start: '13:00', end: '14:00' },
  { id: 'evt_10', title: 'Gym', kind: 'personal', date: '2026-07-03', start: '18:00', end: '19:00' },
  { id: 'evt_11', title: 'Reading Sprint', kind: 'task', date: '2026-07-04', start: '10:00', end: '11:00' },
];
