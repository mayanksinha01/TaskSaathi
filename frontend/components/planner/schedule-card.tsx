'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, GripVertical } from 'lucide-react';

import { priorityAccent } from '@/components/common/priority-badge';
import { formatDuration } from '@/lib/task-utils';
import { formatTime } from '@/lib/planner-utils';
import type { Task } from '@/types/domain';
import { cn } from '@/lib/utils';

interface ScheduleCardProps {
  task: Task;
  showTime?: boolean;
  compact?: boolean;
  className?: string;
}

/** Draggable schedule block representing a task in the planner. */
export function ScheduleCard({ task, showTime = true, compact, className }: ScheduleCardProps) {
  const isDone = task.status === 'done';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      draggable
      onDragStart={(e) => {
        const ev = e as unknown as React.DragEvent<HTMLDivElement>;
        ev.dataTransfer.effectAllowed = 'move';
        ev.dataTransfer.setData('text/plain', task.id);
      }}
      className={cn(
        'group relative flex cursor-grab items-start gap-2 rounded-lg border border-border/60 bg-card/80 p-2.5 shadow-sm backdrop-blur transition-shadow hover:shadow-md active:cursor-grabbing',
        isDone && 'opacity-60',
        className,
      )}
    >
      <span className={cn('mt-0.5 h-full min-h-[2rem] w-1 shrink-0 rounded-full', priorityAccent[task.priority])} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/tasks/${task.id}`}
          className={cn(
            'block truncate text-sm font-medium hover:text-primary',
            isDone && 'text-muted-foreground line-through',
          )}
        >
          {task.title}
        </Link>
        {!compact && (
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
            {showTime && task.dueDate && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {formatTime(task.dueDate)}
              </span>
            )}
            <span>{formatDuration(task.estimatedDuration)}</span>
            <span className="truncate">{task.category}</span>
          </div>
        )}
      </div>
      <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground" />
    </motion.div>
  );
}
