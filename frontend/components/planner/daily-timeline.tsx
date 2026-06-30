'use client';

import * as React from 'react';
import { toast } from 'sonner';

import { ScheduleCard } from '@/components/planner/schedule-card';
import { useUpdateTask } from '@/hooks/use-tasks';
import {
  PLANNER_HOURS,
  bucketByHour,
  formatHour,
  setTaskTime,
  tasksOnDay,
} from '@/lib/planner-utils';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

interface DailyTimelineProps {
  tasks: Task[];
  selectedDate: string;
}

export function DailyTimeline({ tasks, selectedDate }: DailyTimelineProps) {
  const updateTask = useUpdateTask();
  const [overHour, setOverHour] = React.useState<number | null>(null);

  const dayTasks = tasksOnDay(tasks, selectedDate);
  const byHour = bucketByHour(dayTasks);

  const drop = (hour: number, id: string) => {
    setOverHour(null);
    if (!id) return;
    updateTask.mutate(
      { id, data: { dueDate: setTaskTime(selectedDate, hour) } },
      { onSuccess: () => toast.success(`Rescheduled to ${formatHour(hour)}`) },
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/40 backdrop-blur">
      <div className="max-h-[calc(100vh-18rem)] min-h-[420px] overflow-y-auto">
        {PLANNER_HOURS.map((hour) => {
          const hourTasks = byHour.get(hour) ?? [];
          return (
            <div
              key={hour}
              onDragOver={(e) => {
                e.preventDefault();
                setOverHour(hour);
              }}
              onDragLeave={() => setOverHour((h) => (h === hour ? null : h))}
              onDrop={(e) => {
                e.preventDefault();
                drop(hour, e.dataTransfer.getData('text/plain'));
              }}
              className={cn(
                'flex gap-3 border-b border-border/40 px-3 py-2 transition-colors last:border-b-0',
                overHour === hour && 'bg-primary/5',
              )}
            >
              <div className="w-14 shrink-0 pt-1 text-right text-[11px] font-medium text-muted-foreground">
                {formatHour(hour)}
              </div>
              <div className="flex min-h-[3rem] flex-1 flex-col justify-center gap-1.5 py-0.5">
                {hourTasks.length === 0 ? (
                  <div
                    className={cn(
                      'rounded-lg border border-dashed border-transparent py-2 text-center text-[11px] text-transparent transition-colors',
                      overHour === hour && 'border-primary/40 text-muted-foreground',
                    )}
                  >
                    Drop here
                  </div>
                ) : (
                  hourTasks.map((task) => <ScheduleCard key={task.id} task={task} />)
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
