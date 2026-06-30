import type { TaskStatus } from '@/types/domain';

/** Format a duration in minutes as "1h 30m" / "45m". */
export function formatDuration(minutes: number): string {
  if (!minutes) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export const STATUS_META: Record<TaskStatus, { label: string; dot: string; chip: string }> = {
  todo: { label: 'To Do', dot: 'bg-slate-400', chip: 'bg-slate-500/15 text-slate-400' },
  in_progress: { label: 'In Progress', dot: 'bg-blue-500', chip: 'bg-blue-500/15 text-blue-500' },
  done: { label: 'Done', dot: 'bg-emerald-500', chip: 'bg-emerald-500/15 text-emerald-500' },
};

export const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'done'];

/** Relative due-date label + overdue flag. */
export function dueMeta(dueDate?: string | null): { label: string; overdue: boolean } | null {
  if (!dueDate) return null;
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) return null;
  const now = new Date();
  const ms = due.getTime() - now.getTime();
  const overdue = ms < 0;
  const absDays = Math.round(Math.abs(ms) / 86_400_000);
  const absHours = Math.round(Math.abs(ms) / 3_600_000);

  let rel: string;
  if (absHours < 1) rel = overdue ? 'just now' : 'soon';
  else if (absHours < 24) rel = `${absHours}h`;
  else rel = `${absDays}d`;

  const date = due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return { label: overdue ? `Overdue · ${date}` : `${date} · in ${rel}`, overdue };
}

export function subtaskProgress(total: number, done: number): number {
  return total ? Math.round((done / total) * 100) : 0;
}
