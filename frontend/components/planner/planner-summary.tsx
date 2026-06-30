'use client';

import { motion } from 'framer-motion';
import { CalendarCheck, Clock, Inbox, Target } from 'lucide-react';

import { SectionCard } from '@/components/common/section-card';
import { formatDuration } from '@/lib/task-utils';
import { totalMinutes } from '@/lib/planner-utils';
import type { Task } from '@/types/domain';

interface PlannerSummaryProps {
  scopedTasks: Task[];
  unscheduledCount: number;
  scopeLabel: string;
}

export function PlannerSummary({ scopedTasks, unscheduledCount, scopeLabel }: PlannerSummaryProps) {
  const total = scopedTasks.length;
  const done = scopedTasks.filter((t) => t.status === 'done').length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const focus = totalMinutes(scopedTasks);

  const tiles = [
    { label: 'Scheduled', value: String(total), icon: CalendarCheck, tone: 'text-blue-500' },
    { label: 'Focus time', value: formatDuration(focus), icon: Clock, tone: 'text-violet-500' },
    { label: 'Completed', value: `${done}/${total}`, icon: Target, tone: 'text-emerald-500' },
    { label: 'Backlog', value: String(unscheduledCount), icon: Inbox, tone: 'text-amber-500' },
  ];

  return (
    <SectionCard title="Planner Summary" description={scopeLabel}>
      <div className="mb-4">
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>Completion</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t) => {
          const Icon = t.icon;
          return (
            <div key={t.label} className="rounded-xl border border-border/60 bg-background/40 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{t.label}</span>
                <Icon className={`h-4 w-4 ${t.tone}`} />
              </div>
              <p className="mt-1 text-lg font-semibold tabular-nums">{t.value}</p>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
