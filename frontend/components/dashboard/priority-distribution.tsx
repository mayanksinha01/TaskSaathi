'use client';

import * as React from 'react';
import { BarChart3 } from 'lucide-react';
import { SectionCard } from '@/components/common/section-card';
import type { TaskPriority } from '@/services/priorities-api';
import { cn } from '@/lib/utils';

interface PriorityDistributionProps {
  tasks: TaskPriority[];
  index?: number;
}

export function PriorityDistribution({ tasks, index }: PriorityDistributionProps) {
  // Count by baseline priority
  const counts = React.useMemo(() => {
    const pCounts = { urgent: 0, high: 0, medium: 0, low: 0 };
    for (const t of tasks) {
      const p = t.priority.toLowerCase();
      if (p in pCounts) {
        pCounts[p as keyof typeof pCounts]++;
      }
    }
    return pCounts;
  }, [tasks]);

  const total = Math.max(1, tasks.length);

  // Group tasks by risk for the heatmap
  const riskGroups = React.useMemo(() => {
    const high: TaskPriority[] = [];
    const medium: TaskPriority[] = [];
    const low: TaskPriority[] = [];

    for (const t of tasks) {
      if (t.riskScore >= 70.0) {
        high.push(t);
      } else if (t.riskScore >= 30.0) {
        medium.push(t);
      } else {
        low.push(t);
      }
    }
    return { high, medium, low };
  }, [tasks]);

  return (
    <SectionCard
      index={index}
      title="Priority & Risk Heatmap"
      description="Workload distribution and risk factors"
      icon={BarChart3}
      bodyClassName="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {/* 1. Priority Distribution */}
      <div className="space-y-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Priority Distribution
        </h4>
        <div className="space-y-3">
          {Object.entries(counts).map(([priority, count]) => {
            const pct = (count / total) * 100;
            const barColors = {
              urgent: 'bg-red-500',
              high: 'bg-orange-500',
              medium: 'bg-blue-500',
              low: 'bg-slate-400',
            };
            return (
              <div key={priority} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="capitalize">{priority}</span>
                  <span className="text-muted-foreground">{count} tasks ({Math.round(pct)}%)</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full transition-all duration-500', barColors[priority as keyof typeof barColors])}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Risk Heatmap */}
      <div className="space-y-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Deadline Risk Heatmap
        </h4>
        
        {tasks.length === 0 ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            No active tasks to map.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 text-center">
            {/* High Risk Card */}
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
              <span className="text-lg font-bold text-red-500">{riskGroups.high.length}</span>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-red-500/80">
                High Risk
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {riskGroups.high.slice(0, 8).map((t) => (
                  <span
                    key={t.id}
                    title={`${t.title} (${Math.round(t.riskScore)}% risk)`}
                    className="h-2 w-2 rounded-full bg-red-500 animate-pulse"
                  />
                ))}
              </div>
            </div>

            {/* Medium Risk Card */}
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
              <span className="text-lg font-bold text-amber-500">{riskGroups.medium.length}</span>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-500/80">
                Medium Risk
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {riskGroups.medium.slice(0, 8).map((t) => (
                  <span
                    key={t.id}
                    title={`${t.title} (${Math.round(t.riskScore)}% risk)`}
                    className="h-2 w-2 rounded-full bg-amber-500"
                  />
                ))}
              </div>
            </div>

            {/* Low Risk Card */}
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
              <span className="text-lg font-bold text-emerald-500">{riskGroups.low.length}</span>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-500/80">
                Low Risk
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {riskGroups.low.slice(0, 8).map((t) => (
                  <span
                    key={t.id}
                    title={`${t.title} (${Math.round(t.riskScore)}% risk)`}
                    className="h-2 w-2 rounded-full bg-emerald-500"
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
