'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertCircle, Coffee, RefreshCw, Sparkles, UtensilsCrossed } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { priorityAccent } from '@/components/common/priority-badge';
import { formatDuration } from '@/lib/task-utils';
import { formatTime } from '@/lib/planner-utils';
import type { DaySchedule, ScheduleBlock } from '@/types/planner';
import type { Priority } from '@/types/domain';
import { cn } from '@/lib/utils';

function SummaryStrip({ schedule }: { schedule: DaySchedule }) {
  const s = schedule.summary;
  const items = [
    { label: 'Scheduled', value: `${s.scheduled}` },
    { label: 'Focus', value: formatDuration(s.focusMinutes) },
    { label: 'Utilization', value: `${s.utilization}%` },
    { label: 'Unscheduled', value: `${s.unscheduled}` },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 border-b border-border/50 p-3 sm:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="rounded-lg bg-background/40 px-3 py-2">
          <p className="text-[11px] text-muted-foreground">{i.label}</p>
          <p className="text-sm font-semibold tabular-nums">{i.value}</p>
        </div>
      ))}
    </div>
  );
}

function BlockRow({ block, index }: { block: ScheduleBlock; index: number }) {
  const time = `${formatTime(block.start)} – ${formatTime(block.end)}`;

  if (block.type !== 'task') {
    const Icon = block.type === 'lunch' ? UtensilsCrossed : Coffee;
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.03 }}
        className="flex items-center gap-3 px-3 py-1.5 text-xs text-muted-foreground"
      >
        <span className="w-28 shrink-0 text-right font-mono text-[11px]">{time}</span>
        <span className="flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5" /> {block.title} · {formatDuration(block.durationMinutes)}
        </span>
      </motion.div>
    );
  }

  const accent = priorityAccent[(block.priority as Priority) ?? 'medium'] ?? priorityAccent.medium;
  const body = (
    <div className="flex flex-1 items-start gap-2.5">
      <span className={cn('mt-0.5 h-9 w-1 shrink-0 rounded-full', accent)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{block.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {formatDuration(block.durationMinutes)}
          {block.reason ? ` · ${block.reason}` : ''}
        </p>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="flex items-stretch gap-3 px-3 py-1.5"
    >
      <span className="w-28 shrink-0 pt-1 text-right font-mono text-[11px] text-muted-foreground">{time}</span>
      <div className="flex-1 rounded-lg border border-border/60 bg-card/70 p-2.5 shadow-sm">
        {block.taskId ? (
          <Link href={`/tasks/${block.taskId}`} className="hover:text-primary">
            {body}
          </Link>
        ) : (
          body
        )}
      </div>
    </motion.div>
  );
}

interface GeneratedDayScheduleProps {
  schedule?: DaySchedule;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function GeneratedDaySchedule({ schedule, isLoading, isError, onRetry }: GeneratedDayScheduleProps) {
  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-12 text-center">
        <AlertCircle className="h-6 w-6 text-red-500" />
        <p className="text-sm text-red-600 dark:text-red-400">Couldn’t generate a plan.</p>
        <Button variant="outline" className="gap-2" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Retry
        </Button>
      </div>
    );
  }

  if (isLoading || !schedule) {
    return (
      <div className="space-y-2 rounded-2xl border border-border/60 bg-card/40 p-3 backdrop-blur">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 rounded-lg" />
        ))}
      </div>
    );
  }

  if (schedule.blocks.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Nothing to schedule"
        description="Add tasks (ideally with due dates) and the planner will build your day."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/40 backdrop-blur">
      <SummaryStrip schedule={schedule} />
      <div className="max-h-[calc(100vh-22rem)] min-h-[320px] divide-y divide-border/30 overflow-y-auto py-2">
        {schedule.blocks.map((block, i) => (
          <BlockRow key={block.id} block={block} index={i} />
        ))}
      </div>
    </div>
  );
}
