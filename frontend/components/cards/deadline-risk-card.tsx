'use client';

import { LifeBuoy, TriangleAlert } from 'lucide-react';

import { CircularProgress } from '@/components/common/circular-progress';
import { SectionCard } from '@/components/common/section-card';
import { PriorityBadge } from '@/components/common/priority-badge';
import { Button } from '@/components/ui/button';
import { deadlineRisk } from '@/mock/dashboard';

/** Section 4 — Deadline risk with animated circular probability meter. */
export function DeadlineRiskCard({ index }: { index?: number }) {
  const { task, riskPercent, completionProbability, priority, remaining, dueLabel } = deadlineRisk;
  const arcColor =
    completionProbability >= 80
      ? 'text-emerald-500'
      : completionProbability >= 60
        ? 'text-amber-500'
        : 'text-red-500';

  return (
    <SectionCard
      index={index}
      title="Deadline Risk"
      icon={TriangleAlert}
      action={<PriorityBadge priority={priority} />}
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
        <CircularProgress value={completionProbability} colorClassName={arcColor} size={128}>
          <span className="text-2xl font-bold">{completionProbability}%</span>
          <span className="text-[11px] text-muted-foreground">completion</span>
        </CircularProgress>

        <div className="flex-1 space-y-3 text-sm">
          <div>
            <p className="font-medium">{task}</p>
            <p className="text-xs text-muted-foreground">Due {dueLabel}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border/60 bg-background/40 p-3">
              <p className="text-xs text-muted-foreground">Risk</p>
              <p className="text-lg font-semibold text-red-500">{riskPercent}%</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/40 p-3">
              <p className="text-xs text-muted-foreground">Remaining</p>
              <p className="text-lg font-semibold">{remaining}</p>
            </div>
          </div>
          <Button className="w-full gap-2 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white hover:opacity-90">
            <LifeBuoy className="h-4 w-4" />
            Rescue Mode
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
