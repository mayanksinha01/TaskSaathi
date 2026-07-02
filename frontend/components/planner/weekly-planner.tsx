'use client';

import * as React from 'react';
import { toast } from 'sonner';

import { ScheduleCard } from '@/components/planner/schedule-card';
import { useUpdateTask } from '@/hooks/use-tasks';
import { setTaskTime, tasksOnDay, weekDays } from '@/lib/planner-utils';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

export function WeeklyPlanner({ tasks, selectedDate }: { tasks: Task[]; selectedDate: string }) {
  const updateTask = useUpdateTask();
  const [overDay, setOverDay] = React.useState<string | null>(null);

  const days = weekDays(selectedDate);
  const tasksById = React.useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const drop = (dayKey: string, id: string) => {
    setOverDay(null);
    if (!id) return;
    // Preserve the task's existing time-of-day; default to 9 AM.
    const existing = tasksById.get(id);
    const hour = existing?.dueDate ? new Date(existing.dueDate).getHours() : 9;
    updateTask.mutate(
      { id, data: { dueDate: setTaskTime(dayKey, hour) } },
      { onSuccess: () => toast.success('Task moved') },
    );
  };

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {days.map((day) => {
        const dayTasks = tasksOnDay(tasks, day.key);
        return (
          <div
            key={day.key}
            onDragOver={(e) => {
              e.preventDefault();
              setOverDay(day.key);
            }}
            onDragLeave={() => setOverDay((d) => (d === day.key ? null : d))}
            onDrop={(e) => {
              e.preventDefault();
              drop(day.key, e.dataTransfer.getData('text/plain'));
            }}
            className={cn(
              'flex min-h-[260px] flex-col gap-2 rounded-xl border bg-card p-2 shadow-sm transition-colors duration-150',
              overDay === day.key ? 'border-primary/40 bg-secondary' : 'border-border',
            )}
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] uppercase text-muted-foreground">{day.label}</span>
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                    day.isToday ? 'bg-primary text-primary-foreground' : 'text-foreground',
                  )}
                >
                  {day.dayNum}
                </span>
              </div>
              {dayTasks.length > 0 && (
                <span className="text-[11px] text-muted-foreground">{dayTasks.length}</span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-1.5">
              {dayTasks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/50 py-4 text-[11px] text-muted-foreground">
                  {overDay === day.key ? 'Drop here' : '—'}
                </div>
              ) : (
                dayTasks.map((task) => <ScheduleCard key={task.id} task={task} compact />)
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
