'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { priorityAccent } from '@/components/common/priority-badge';
import { formatDuration } from '@/lib/task-utils';
import { formatTime, keyToDate, todayKey } from '@/lib/planner-utils';
import type { DaySchedule, WeekSchedule } from '@/types/planner';
import type { Priority } from '@/types/domain';
import { cn } from '@/lib/utils';

function DayColumn({ day }: { day: DaySchedule }) {
  const d = keyToDate(day.date);
  const isToday = day.date === todayKey();
  const taskBlocks = day.blocks.filter((b) => b.type === 'task');

  return (
    <div className="flex min-h-[280px] flex-col rounded-xl border border-border/50 bg-card/40 p-2 backdrop-blur">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[11px] uppercase text-muted-foreground">
          {d.toLocaleDateString(undefined, { weekday: 'short' })}
        </span>
        <span
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
            isToday ? 'bg-primary text-primary-foreground' : 'text-foreground',
          )}
        >
          {d.getDate()}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        {taskBlocks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-[11px] text-muted-foreground">—</div>
        ) : (
          taskBlocks.map((block, i) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Link
                href={block.taskId ? `/tasks/${block.taskId}` : '#'}
                className="flex items-start gap-1.5 rounded-lg border border-border/50 bg-background/50 p-1.5 hover:border-primary/40"
              >
                <span
                  className={cn(
                    'mt-0.5 h-7 w-1 shrink-0 rounded-full',
                    priorityAccent[(block.priority as Priority) ?? 'medium'] ?? priorityAccent.medium,
                  )}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-medium">{block.title}</span>
                  <span className="block text-[10px] text-muted-foreground">{formatTime(block.start)}</span>
                </span>
              </Link>
            </motion.div>
          ))
        )}
      </div>

      <div className="mt-2 px-1 text-[10px] text-muted-foreground">
        {formatDuration(day.summary.focusMinutes)} focus
      </div>
    </div>
  );
}

interface GeneratedWeekScheduleProps {
  schedule?: WeekSchedule;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function GeneratedWeekSchedule({ schedule, isLoading, isError, onRetry }: GeneratedWeekScheduleProps) {
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
        <AlertCircle className="h-6 w-6 text-red-500" />
        <p className="text-sm text-red-600 dark:text-red-400">Couldn’t generate a weekly plan.</p>
        <Button variant="outline" className="gap-2" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Retry
        </Button>
      </div>
    );
  }

  if (isLoading || !schedule) {
    return (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {schedule.days.map((day) => (
        <DayColumn key={day.date} day={day} />
      ))}
    </div>
  );
}
