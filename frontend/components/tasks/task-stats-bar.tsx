'use client';

import { CheckCircle2, Circle, Clock3, ListTodo, TriangleAlert } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import { useTaskStats } from '@/hooks/use-tasks';
import type { TaskStats } from '@/types/domain';
import { cn } from '@/lib/utils';

const tiles = [
  { key: 'total', label: 'Total', icon: ListTodo, tone: 'text-foreground' },
  { key: 'todo', label: 'To Do', icon: Circle, tone: 'text-slate-400' },
  { key: 'inProgress', label: 'In Progress', icon: Clock3, tone: 'text-blue-500' },
  { key: 'done', label: 'Done', icon: CheckCircle2, tone: 'text-emerald-500' },
  { key: 'overdue', label: 'Overdue', icon: TriangleAlert, tone: 'text-red-500' },
] as const;

export function TaskStatsBar({ className }: { className?: string }) {
  const { data, isLoading, isError } = useTaskStats();

  if (isLoading) {
    return (
      <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-5', className)}>
        {tiles.map((t) => (
          <Skeleton key={t.key} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  // Graceful fallback when the backend is unavailable.
  const stats: TaskStats =
    data ?? { total: 0, todo: 0, inProgress: 0, done: 0, overdue: 0, completionRate: 0 };

  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-5', className)}>
      {tiles.map((t) => {
        const Icon = t.icon;
        return (
          <div
            key={t.key}
            className="rounded-xl border border-border/60 bg-card/60 p-3.5 shadow-sm backdrop-blur"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{t.label}</span>
              <Icon className={cn('h-4 w-4', t.tone)} />
            </div>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{stats[t.key]}</p>
            {t.key === 'done' && (
              <p className="text-[11px] text-emerald-500">{stats.completionRate}% complete</p>
            )}
          </div>
        );
      })}
      {isError && (
        <p className="col-span-full text-xs text-muted-foreground">
          Showing defaults — start the backend to see live statistics.
        </p>
      )}
    </div>
  );
}
