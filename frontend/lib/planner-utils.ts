import type { Task } from '@/types/domain';

/** Local YYYY-MM-DD key for a Date. */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

/** Parse a YYYY-MM-DD key into a local Date (midnight). */
export function keyToDate(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

/** Shift a date key by a number of days. */
export function shiftKey(key: string, days: number): string {
  const d = keyToDate(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

/** Build an ISO datetime string for a given day + hour (local → UTC). */
export function setTaskTime(key: string, hour: number, minutes = 0): string {
  const hh = String(hour).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return new Date(`${key}T${hh}:${mm}:00`).toISOString();
}

/** The Monday-based week containing `key`, as 7 day descriptors. */
export function weekDays(key: string): { key: string; label: string; dayNum: number; isToday: boolean }[] {
  const d = keyToDate(key);
  const dow = d.getDay(); // 0 Sun .. 6 Sat
  const toMonday = dow === 0 ? -6 : 1 - dow;
  d.setDate(d.getDate() + toMonday);
  const today = todayKey();
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(d);
    day.setDate(d.getDate() + i);
    const k = dateKey(day);
    return {
      key: k,
      label: day.toLocaleDateString(undefined, { weekday: 'short' }),
      dayNum: day.getDate(),
      isToday: k === today,
    };
  });
}

export function formatLongDate(key: string): string {
  return keyToDate(key).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatWeekRange(key: string): string {
  const days = weekDays(key);
  const start = keyToDate(days[0]!.key);
  const end = keyToDate(days[6]!.key);
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  return `${start.toLocaleDateString(undefined, opts)} – ${end.toLocaleDateString(undefined, opts)}`;
}

/** Hours shown on the daily timeline (6 AM – 10 PM). */
export const PLANNER_HOURS: number[] = Array.from({ length: 17 }, (_, i) => i + 6);

export function formatHour(hour: number): string {
  const period = hour < 12 ? 'AM' : 'PM';
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${period}`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function isScheduled(task: Task): boolean {
  return Boolean(task.dueDate);
}

export function tasksOnDay(tasks: Task[], key: string): Task[] {
  return tasks.filter((t) => t.dueDate && dateKey(new Date(t.dueDate)) === key);
}

/** Bucket a day's tasks by their start hour, clamped to the visible range. */
export function bucketByHour(tasks: Task[]): Map<number, Task[]> {
  const map = new Map<number, Task[]>();
  const min = PLANNER_HOURS[0]!;
  const max = PLANNER_HOURS[PLANNER_HOURS.length - 1]!;
  for (const task of tasks) {
    if (!task.dueDate) continue;
    const raw = new Date(task.dueDate).getHours();
    const hour = Math.min(max, Math.max(min, raw));
    const arr = map.get(hour) ?? [];
    arr.push(task);
    map.set(hour, arr);
  }
  return map;
}

export function totalMinutes(tasks: Task[]): number {
  return tasks.reduce((sum, t) => sum + (t.estimatedDuration || 0), 0);
}
