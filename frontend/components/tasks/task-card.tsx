'use client';

import * as React from 'react';
import Link from 'next/link';
import { CalendarClock, Clock, GripVertical, ListChecks, MoreVertical, Pencil, Sparkles, Trash2 } from 'lucide-react';

import { PriorityBadge, priorityAccent } from '@/components/common/priority-badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { dueMeta, formatDuration } from '@/lib/task-utils';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

interface TaskCardProps extends React.HTMLAttributes<HTMLDivElement> {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  showHandle?: boolean;
}

export function TaskCard({ task, onEdit, onDelete, showHandle, className, ...rest }: TaskCardProps) {
  const due = dueMeta(task.dueDate);
  const doneSubtasks = task.subtasks.filter((s) => s.isCompleted).length;

  return (
    <div
      className={cn(
        'group relative rounded-xl border border-border/60 bg-card/70 p-3.5 shadow-sm backdrop-blur transition-shadow hover:shadow-md',
        className,
      )}
      {...rest}
    >
      <span className={cn('absolute left-0 top-3 h-[calc(100%-1.5rem)] w-1 rounded-r-full', priorityAccent[task.priority])} />

      <div className="flex items-start justify-between gap-2 pl-2">
        <Link href={`/tasks/${task.id}`} className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-medium leading-snug hover:text-primary">{task.title}</p>
        </Link>
        <div className="flex shrink-0 items-center">
          {showHandle && (
            <GripVertical className="h-4 w-4 cursor-grab text-muted-foreground/50 group-hover:text-muted-foreground" />
          )}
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
              <DropdownMenuItem
                className="text-red-500 focus:text-red-500"
                onSelect={() => onDelete?.(task)}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 pl-2">
          {task.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-md bg-muted/70 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Progress */}
      {task.progress > 0 && (
        <div className="mt-2.5 pl-2">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${task.progress}%` }} />
          </div>
        </div>
      )}

      {/* Meta */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-2 text-xs text-muted-foreground">
        <PriorityBadge priority={task.priority} />
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" /> {formatDuration(task.estimatedDuration)}
        </span>
        {task.subtasks.length > 0 && (
          <span className="flex items-center gap-1">
            <ListChecks className="h-3 w-3" /> {doneSubtasks}/{task.subtasks.length}
          </span>
        )}
        {due && (
          <span className={cn('flex items-center gap-1', due.overdue && 'text-red-500')}>
            <CalendarClock className="h-3 w-3" /> {due.label}
          </span>
        )}
        {task.aiPriorityScore >= 0.8 && (
          <span className="flex items-center gap-1 text-accent">
            <Sparkles className="h-3 w-3" /> AI: high
          </span>
        )}
      </div>
    </div>
  );
}
