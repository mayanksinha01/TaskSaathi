'use client';

import Link from 'next/link';
import { CalendarClock, Check, Clock, ListChecks, MoreVertical, Pencil, Trash2 } from 'lucide-react';

import { PriorityBadge, priorityAccent } from '@/components/common/priority-badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUpdateTask } from '@/hooks/use-tasks';
import { STATUS_META, dueMeta, formatDuration } from '@/lib/task-utils';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

export function TaskRow({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}) {
  const updateTask = useUpdateTask();
  const due = dueMeta(task.dueDate);
  const isDone = task.status === 'done';
  const doneSubtasks = task.subtasks.filter((s) => s.isCompleted).length;

  const toggleDone = () =>
    updateTask.mutate({ id: task.id, data: { status: isDone ? 'todo' : 'done' } });

  return (
    <div className="group flex items-center gap-3 rounded-xl border border-border/50 bg-card/50 px-3 py-2.5 backdrop-blur transition-colors hover:border-border hover:bg-card/80">
      <span className={cn('h-8 w-1 shrink-0 rounded-full', priorityAccent[task.priority])} />

      <button
        type="button"
        aria-label={isDone ? 'Mark as to do' : 'Mark as done'}
        onClick={toggleDone}
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
          isDone ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-muted-foreground/40 hover:border-primary',
        )}
      >
        {isDone && <Check className="h-3 w-3" />}
      </button>

      <Link href={`/tasks/${task.id}`} className="min-w-0 flex-1">
        <p className={cn('truncate text-sm font-medium hover:text-primary', isDone && 'text-muted-foreground line-through')}>
          {task.title}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={cn('rounded px-1.5 py-0.5 text-[10px]', STATUS_META[task.status].chip)}>
            {STATUS_META[task.status].label}
          </span>
          <span className="truncate">{task.category}</span>
        </div>
      </Link>

      <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
        {task.subtasks.length > 0 && (
          <span className="flex items-center gap-1">
            <ListChecks className="h-3 w-3" /> {doneSubtasks}/{task.subtasks.length}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> {formatDuration(task.estimatedDuration)}
        </span>
        {due && (
          <span className={cn('flex items-center gap-1', due.overdue && 'text-red-500')}>
            <CalendarClock className="h-3 w-3" /> {due.label}
          </span>
        )}
      </div>

      <PriorityBadge priority={task.priority} />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Task actions"
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onSelect={() => onEdit?.(task)}>
            <Pencil className="h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem className="text-red-500 focus:text-red-500" onSelect={() => onDelete?.(task)}>
            <Trash2 className="h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
