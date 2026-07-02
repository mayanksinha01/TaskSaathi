'use client';

import * as React from 'react';

import { TaskCard } from '@/components/tasks/task-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useUpdateTask } from '@/hooks/use-tasks';
import { STATUS_META, STATUS_ORDER } from '@/lib/task-utils';
import type { Task, TaskStatus } from '@/types/domain';
import { cn } from '@/lib/utils';

interface TaskKanbanViewProps {
  tasks: Task[];
  isLoading: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskKanbanView({ tasks, isLoading, onEdit, onDelete }: TaskKanbanViewProps) {
  const updateTask = useUpdateTask();
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [overColumn, setOverColumn] = React.useState<TaskStatus | null>(null);

  const columns = React.useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], done: [] };
    for (const task of tasks) grouped[task.status].push(task);
    return grouped;
  }, [tasks]);

  const handleDrop = (status: TaskStatus) => {
    setOverColumn(null);
    const id = draggingId;
    setDraggingId(null);
    if (!id) return;
    const task = tasks.find((t) => t.id === id);
    if (task && task.status !== status) {
      // Optimistic move handled by the mutation cache update.
      updateTask.mutate({ id, data: { status } });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STATUS_ORDER.map((s) => (
          <div key={s} className="space-y-2 rounded-2xl border border-border bg-secondary/30 p-3">
            <Skeleton className="h-5 w-24" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {STATUS_ORDER.map((status) => {
        const meta = STATUS_META[status];
        const items = columns[status];
        return (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              setOverColumn(status);
            }}
            onDragLeave={() => setOverColumn((c) => (c === status ? null : c))}
            onDrop={() => handleDrop(status)}
            className={cn(
              'flex flex-col gap-2 rounded-2xl border bg-secondary/30 p-3 transition-colors duration-150',
              overColumn === status ? 'border-primary/40 bg-secondary/60' : 'border-border',
            )}
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                <h3 className="text-sm font-semibold">{meta.label}</h3>
              </div>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {items.length}
              </span>
            </div>

            <div className="flex min-h-[120px] flex-col gap-2">
              {items.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  showHandle
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', task.id);
                    setDraggingId(task.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverColumn(null);
                  }}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  className={cn('cursor-grab active:cursor-grabbing', draggingId === task.id && 'opacity-50')}
                />
              ))}
              {items.length === 0 && (
                <p className="rounded-lg border border-dashed border-border/50 py-6 text-center text-xs text-muted-foreground">
                  Drop tasks here
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
