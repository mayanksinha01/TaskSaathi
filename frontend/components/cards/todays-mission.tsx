'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Check, ListChecks } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { PriorityBadge, priorityAccent } from '@/components/common/priority-badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useTasks, useTaskStats, useUpdateTask } from '@/hooks/use-tasks';
import { fallbackTasks } from '@/mock/tasks';
import { formatDuration } from '@/lib/task-utils';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

/** Section 3 — Today's Mission, backed by the live task API (with an offline
 *  fallback so AI Home keeps working without a backend). */
export function TodaysMission({ index }: { index?: number }) {
  const { data, isLoading } = useTasks({ sortBy: 'ai_priority_score', order: 'desc', pageSize: 5 });
  const stats = useTaskStats();
  const updateTask = useUpdateTask();

  const online = Boolean(data);
  const tasks: Task[] = (data?.items ?? fallbackTasks).slice(0, 5);

  // Local toggle state is only used in offline/fallback mode.
  const [localDone, setLocalDone] = React.useState<Record<string, boolean>>({});
  const isDone = (t: Task) => (online ? t.status === 'done' : localDone[t.id] ?? t.status === 'done');

  const toggle = (t: Task) => {
    if (online) {
      updateTask.mutate({ id: t.id, data: { status: t.status === 'done' ? 'todo' : 'done' } });
    } else {
      setLocalDone((d) => ({ ...d, [t.id]: !(d[t.id] ?? t.status === 'done') }));
    }
  };

  const completed = tasks.filter(isDone).length;
  const total = tasks.length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <SectionCard
      index={index}
      title="Today's Mission"
      icon={ListChecks}
      action={
        <span className="text-xs font-medium text-muted-foreground">
          {completed}/{total} done
        </span>
      }
    >
      {/* Overall progress */}
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>

      {/* Task statistics */}
      {stats.data && (
        <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{stats.data.total} total</span>
          <span className="text-blue-500">{stats.data.inProgress} in progress</span>
          <span className="text-emerald-500">{stats.data.done} done</span>
          {stats.data.overdue > 0 && <span className="text-red-500">{stats.data.overdue} overdue</span>}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => {
            const done = isDone(task);
            return (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => toggle(task)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-border/50 bg-background/30 p-3 text-left transition-colors hover:border-border hover:bg-muted/40"
                >
                  <span className={cn('h-8 w-1 shrink-0 rounded-full', priorityAccent[task.priority])} />
                  <motion.span
                    whileTap={{ scale: 0.85 }}
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                      done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-muted-foreground/40',
                    )}
                  >
                    {done && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                        <Check className="h-3 w-3" />
                      </motion.span>
                    )}
                  </motion.span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        'block truncate text-sm font-medium transition-colors',
                        done && 'text-muted-foreground line-through',
                      )}
                    >
                      {task.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {task.category} · {formatDuration(task.estimatedDuration)}
                    </span>
                  </span>

                  <PriorityBadge priority={task.priority} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
