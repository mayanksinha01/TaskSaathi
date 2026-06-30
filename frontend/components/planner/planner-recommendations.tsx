'use client';

import * as React from 'react';
import { AlertTriangle, CheckCircle, Sparkles } from 'lucide-react';
import { SectionCard } from '@/components/common/section-card';
import type { SchedulingConflict, PlannerRecommendation } from '@/types/planner';
import { Button } from '@/components/ui/button';

interface PlannerRecommendationsProps {
  conflicts: SchedulingConflict[];
  recommendations: PlannerRecommendation[];
  onFixAll?: () => void;
  isFixing?: boolean;
}

export function PlannerRecommendations({
  conflicts,
  recommendations,
  onFixAll,
  isFixing = false,
}: PlannerRecommendationsProps) {
  const hasIssues = conflicts.length > 0 || recommendations.length > 0;

  return (
    <SectionCard
      title="AI Schedule Insights"
      description="Conflicts and recommendations"
      icon={Sparkles}
      action={
        hasIssues && onFixAll ? (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 rounded-lg px-2 text-xs font-semibold text-primary hover:text-primary/95"
            onClick={onFixAll}
            disabled={isFixing}
          >
            {isFixing ? 'Resolving...' : 'Auto-Fix All'}
          </Button>
        ) : undefined
      }
      bodyClassName="space-y-3"
    >
      {!hasIssues ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/10 bg-emerald-500/5 py-6 text-center">
          <CheckCircle className="mb-1.5 h-5 w-5 text-emerald-500" />
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Schedule is fully optimized!
          </p>
          <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70">
            No conflicts detected today.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Conflicts */}
          {conflicts.map((c) => (
            <div
              key={c.id}
              className="flex items-start gap-2.5 rounded-xl border border-red-500/10 bg-red-500/5 p-3 text-left transition-all hover:bg-red-500/10"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              <div>
                <p className="text-xs font-semibold text-red-700 dark:text-red-400">
                  {c.title}
                </p>
                <p className="text-[11px] text-red-600/80 dark:text-red-400/80">
                  {c.message}
                </p>
              </div>
            </div>
          ))}

          {/* Recommendations */}
          {recommendations.map((r) => (
            <div
              key={r.id}
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/15 bg-amber-500/5 p-3 text-left transition-all hover:bg-amber-500/10"
            >
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-500">
                  {r.title}
                </p>
                <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80">
                  {r.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
